export interface AuthenticatedUser {
  id: string;
  identitySubject: string;
  email: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}
