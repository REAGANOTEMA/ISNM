import { apiPost } from './client';

export interface OtpRequestResult {
  sent: boolean;
  expiresIn: number;
  /** Present only when the backend runs with SMS_DRIVER=log (local dev). */
  devCode?: string;
}

export interface OtpVerifyResult {
  verified: boolean;
  token: string;
}

export interface ApplicationSubmitResult {
  applicationNumber: string;
  submittedAt: string;
  firstName: string;
  surname: string;
  programme: string;
  intake: string;
}

export function requestOtp(phone: string): Promise<OtpRequestResult> {
  return apiPost<OtpRequestResult>('/otp/request', { phone, purpose: 'application' });
}

export function verifyOtp(phone: string, code: string): Promise<OtpVerifyResult> {
  return apiPost<OtpVerifyResult>('/otp/verify', { phone, code, purpose: 'application' });
}

export function submitApplication(form: FormData): Promise<ApplicationSubmitResult> {
  return apiPost<ApplicationSubmitResult>('/applications/submit', form);
}
