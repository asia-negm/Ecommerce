export interface LoggedUser {
  id:string
  name:string
  role:string
  iat:number
  exp:number
}
export interface SignUp {
  name: string
  email: string
  password: string
  rePassword: string
  phone: string
}
