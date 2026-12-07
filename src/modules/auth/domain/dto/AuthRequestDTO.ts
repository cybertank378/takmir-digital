export interface AuthLoginRequestDTO {
  readonly identifier: string;
  readonly password: string;
}

export interface AuthRegisterRequestDTO {
  readonly managerName: string;
  readonly email: string;
  readonly phone: string;
  readonly username: string;
  readonly password: string;
  readonly worshipPlaceType: "MASJID" | "MUSHOLLA";
  readonly mosqueName: string;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
}

export interface AuthVerifyEmailRequestDTO {
  readonly email: string;
  readonly otp: string;
}

export interface AuthResetPasswordRequestDTO {
  readonly email: string;
  readonly otp: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}
