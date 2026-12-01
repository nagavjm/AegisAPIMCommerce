import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, finalize, throwError } from 'rxjs';
import { GatewaySessionService } from '../services/gateway-session.service';
import { LoadingService } from '../services/loading.service';

export const apimInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(GatewaySessionService);
  const loading = inject(LoadingService);
  const snackBar = inject(MatSnackBar);

  let headers = req.headers.set('X-Correlation-Id', crypto.randomUUID());

  const token = session.jwtToken();
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  const subKey = session.subscriptionKey();
  if (subKey) {
    headers = headers.set('Ocp-Apim-Subscription-Key', subKey);
  }

  loading.start();

  return next(req.clone({ headers })).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred.';
      if (error.status === 0) {
        message = 'Cannot reach Azure APIM. Check APIM URL, Dev Tunnels, and CORS settings.';
      } else if (error.status === 401) {
        message = 'Unauthorized (401): Missing or expired JWT token.';
      } else if (error.status === 403) {
        message = 'Forbidden (403): Your role does not have permission for this action.';
      } else if (error.status === 429) {
        message = 'Rate limit exceeded (429): Please wait before retrying.';
      } else if (error.error?.detail) {
        message = error.error.detail;
      } else if (error.error?.title) {
        message = error.error.title;
      } else if (error.message) {
        message = error.message;
      }

      snackBar.open(message, 'Dismiss', { duration: 5000 });
      return throwError(() => error);
    }),
    finalize(() => loading.stop())
  );
};
