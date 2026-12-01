import React, { useContext, useState } from 'react'
import { FaEye, FaEyeSlash, FaUser } from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from "formik";
import * as Yup from 'yup';
import { googleLoginAPI, loginAPI, registerAPI } from "../services/allAPI";
import { ToastContainer, toast } from 'react-toastify';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { routeContext } from '../contextAPI/RouteGaurdContext';

const getErrorMessage = (result, fallback) => {
  const responseData = result?.response?.data
  if (typeof responseData === 'string') return responseData
  if (typeof responseData?.message === 'string') return responseData.message
  if (typeof result?.message === 'string') return result.message
  return fallback
}

function Auth({insideRegister}) {

  const {setRole,setAuthorisedUser} = useContext(routeContext)
  const navigate = useNavigate()
  const [togglePasswordType,setTogglePasswordType] = useState(false)

  const formik = useFormik({
    initialValues:{
      username:"",
      email:"",
      password:""
    },
    validationSchema: Yup.object({
      username: insideRegister
        ? Yup.string().trim().min(3,"Must be atleast 3 characters").required("Username Required")
        : Yup.string(),
      email:Yup.string().trim().email("Invalid email").required("Email Required"),
      password:Yup.string().required("Password Required")
    }),
    onSubmit: async (values,{resetForm})=>{
      const userData = {
        ...values,
        username: values.username.trim(),
        email: values.email.trim().toLowerCase()
      }
      const succeeded = insideRegister
        ? await handleRegister(userData)
        : await handleLogin(userData)

      if(insideRegister && succeeded){
        resetForm()
      }
    }
  })

  const handleLogin = async (userData)=>{
    const result = await loginAPI(userData)
     if(result?.status==200 && result.data?.token && result.data?.user){
      toast.success("Login Successfull!!!")
      sessionStorage.setItem("token",result.data.token)
      sessionStorage.setItem("user",JSON.stringify(result.data.user))
      setAuthorisedUser(true)
      setTimeout(() => {
        if(result.data.user.role=="admin"){
          setRole("admin")
          navigate('/admin')
        }else{
          setRole("user")
          navigate('/')
        }
      }, 2500);
      return true
    }else{
      toast.error(getErrorMessage(result,"Unable to login. Please try again."))
      return false
    }
  }

  const handleRegister = async (userData)=>{
    const result = await registerAPI(userData)
    if(result?.status==201){
      toast.success("Successfully Registered... Please Login!!!")
      setTimeout(() => navigate('/login'), 1200)
      return true
    }else{
      toast.error(getErrorMessage(result,"Unable to register. Please try again."))
      return false
    }
  }

  const handleGoogleLogin = async (credentialResponse)=>{
    try {
      if(!credentialResponse?.credential){
        toast.error("Google login failed. Please try again.")
        return
      }
      const {email,name,picture} = jwtDecode(credentialResponse.credential)
      const result = await googleLoginAPI({
        username:name,
        email,
        password:"googlePassword",
        picture
      })
      if(result?.status==200 && result.data?.token && result.data?.user){
        toast.success("Login Successfull!!!")
        sessionStorage.setItem("token",result.data.token)
        sessionStorage.setItem("user",JSON.stringify(result.data.user))
        setAuthorisedUser(true)
        setRole(result.data.user.role)
        setTimeout(() => {
          navigate(result.data.user.role=="admin" ? '/admin' : '/')
        }, 2500)
      }else{
        toast.error(getErrorMessage(result,"Google login failed. Please try again."))
      }
    } catch {
      toast.error("Google login failed. Please try again.")
    }
  }
  
  return (
    <div className='w-full min-h-screen flex justify-center items-center bg-[url(/landing.jpg)] bg-cover bg-center text-white'>
      <div className="p-10">
        <h1 className="text-center font-bold text-3xl">BOOK STORE</h1>
        <div style={{width:'400px'}} className='bg-black text-white p-5 flex justify-center items-center flex-col my-5'>
          <div style={{width:'80px',height:'80px',borderRadius:'50%'}} className="border mb-5 flex justify-center items-center">
            <FaUser className='text-3xl'/>
          </div>
          <h1 className="text-2xl"> {insideRegister ? "Register": "Login"} </h1>
          <form  onSubmit={formik.handleSubmit} className="my-5 w-full">
            {/* username */}
            {
              insideRegister &&
              <>
              <input name='username' value={formik.values.username} onChange={formik.handleChange} onBlur={formik.handleBlur} className='bg-white p-2 w-full rounded mt-5 mb-3 text-black' type="text" autoComplete="username" placeholder='Username' />
              <div className="mb-3 text-xs text-yellow-400">{formik.errors.username}</div>
              </>
            }

            {/* email */}
            <input name='email' value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} className='bg-white p-2 w-full rounded mb-3 text-black' type="email" autoComplete="email" placeholder='E Mail' />
            <div className="mb-3 text-xs text-yellow-400">{formik.errors.email}</div>
            {/* password */}
            <div className='flex items-center'>
              <input name='password' value={formik.values.password} onChange={formik.handleChange} onBlur={formik.handleBlur} className='bg-white p-2 w-full rounded mb-3 text-black' type={togglePasswordType?"text":"password"} autoComplete={insideRegister ? "new-password" : "current-password"} placeholder='Password' />
              { togglePasswordType ?
                <FaEyeSlash onClick={()=>setTogglePasswordType(!togglePasswordType)} className='text-gray-500 cursor-pointer' style={{marginTop:'-20px',marginLeft:'-30px'}}/>
              :
                <FaEye onClick={()=>setTogglePasswordType(!togglePasswordType)} className='text-gray-500 cursor-pointer' style={{marginTop:'-20px',marginLeft:'-30px'}}/>
                }
            </div>
            <div className="mb-3 text-xs text-yellow-400">{formik.errors.password}</div>
            {/* forgot password */}
            <div className="flex justify-between mb-5">
                  <p className="text-xs text-orange-300">*Never Share your password with others.</p>
                  { !insideRegister &&
                    <button type="button" className="text-xs underline">Forgot Password</button>
                  }
            </div>
            {/* login / register btn */}
            <div className="text-center">
              {
                insideRegister ?
                <button type='submit' disabled={formik.isSubmitting} className="bg-green-700 p-2 w-full rounded disabled:opacity-60">{formik.isSubmitting ? "Registering..." : "Register"}</button>
                :
                <button type='submit' disabled={formik.isSubmitting} className="bg-green-700 p-2 w-full rounded disabled:opacity-60">{formik.isSubmitting ? "Logging in..." : "Login"}</button>
              }
            </div>
            {/* google authentication */}
           {
            !insideRegister &&
             <div className="my-5 text-center">
              <p>------------------or-------------------</p>
              <div className="mt-2 flex justify-center items-center w-full">
                <GoogleLogin
                  onSuccess={credentialResponse => {
                    handleGoogleLogin(credentialResponse)
                  }}
                  onError={() => {
                    console.log('Login Failed');
                  }}
                />
              </div>
             </div>
           }
           {/* new / already exist user */}
           <div className="my-5 text-center">
            {
              insideRegister ?
              <p className='text-blue-500'>Existing user? <Link to={'/login'} className='underline ms-5'>Login</Link></p>
              :
              <p className='text-blue-500'>New user? <Link to={'/register'} className='underline ms-5'>Register</Link></p>
            }
           </div>
          </form>
        </div>
      </div>
      {/* toaster */}
      <ToastContainer position='top-center' theme='colored' autoClose={3000} />
    </div>
  )
}

export default Auth