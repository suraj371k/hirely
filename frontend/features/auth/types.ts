export interface SignupFormValues {
  fullName: string;
  email: string;
  password: string;
  agreedToTerms: boolean;
}

export interface SignupFormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  terms?: string;
}
