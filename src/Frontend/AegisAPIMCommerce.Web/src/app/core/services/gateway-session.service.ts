import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

const STORAGE_KEYS = {
  apimBaseUrl: 'aegis_apim_base_url',
  subscriptionKey: 'aegis_apim_sub_key',
  jwtToken: 'aegis_jwt_token'
};

@Injectable({ providedIn: 'root' })
export class GatewaySessionService {
  readonly apimBaseUrl = signal<string>(
    sessionStorage.getItem(STORAGE_KEYS.apimBaseUrl) || environment.apimBaseUrl
  );
  readonly subscriptionKey = signal<string>(
    sessionStorage.getItem(STORAGE_KEYS.subscriptionKey) || ''
  );
  readonly jwtToken = signal<string>(
    sessionStorage.getItem(STORAGE_KEYS.jwtToken) || ''
  );

  readonly isConfigured = computed(
    () => !this.apimBaseUrl().includes('YOUR-APIM-NAME') && this.jwtToken().trim().length > 0
  );

  readonly fullProductUrl = computed(
    () => `${this.apimBaseUrl()}${environment.productApiPath}`
  );

  readonly fullOrderUrl = computed(
    () => `${this.apimBaseUrl()}${environment.orderApiPath}`
  );

  updateSettings(apimBaseUrl: string, subscriptionKey: string, jwtToken: string): void {
    const cleanUrl = apimBaseUrl.trim().replace(/\/+$/, '');
    this.apimBaseUrl.set(cleanUrl || environment.apimBaseUrl);
    this.subscriptionKey.set(subscriptionKey.trim());
    this.jwtToken.set(jwtToken.trim());

    sessionStorage.setItem(STORAGE_KEYS.apimBaseUrl, this.apimBaseUrl());
    sessionStorage.setItem(STORAGE_KEYS.subscriptionKey, this.subscriptionKey());
    sessionStorage.setItem(STORAGE_KEYS.jwtToken, this.jwtToken());
  }

  clear(): void {
    sessionStorage.removeItem(STORAGE_KEYS.apimBaseUrl);
    sessionStorage.removeItem(STORAGE_KEYS.subscriptionKey);
    sessionStorage.removeItem(STORAGE_KEYS.jwtToken);
    this.apimBaseUrl.set(environment.apimBaseUrl);
    this.subscriptionKey.set('');
    this.jwtToken.set('');
  }
}
