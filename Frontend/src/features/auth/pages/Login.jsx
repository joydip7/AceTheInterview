import React from 'react'
import "../auth.form.scss"
import { useNavigate, Link } from 'react-router'
import {useAuth} from "../hooks/useAuth"
import { useState } from 'react'


const Login = ()=>{

     const navigate = useNavigate();
    const{ loading, handleLogin} = useAuth();


    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    

    const handleSubmit = async(e)=>{
        e.preventDefault();
        try {
            await handleLogin({email, password})
            navigate("/");
        } catch (err) {
            alert("Login failed: " + (err.response?.data?.message || err.message));
        }
    }
    if(loading){
        return (
            <main className="global-loader-container">
                <div className="global-spinner"></div>
                <h2 className="global-loader-text">Authenticating...</h2>
            </main>
        )
    }
    return(
       <main>
        <div className="form-container">
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label htmlFor="email">Email</label>
                    <input 
                    onChange={(e)=>{setEmail(e.target.value)}}
                    type="email" id="email" placeholder='Enter email address'/>
                </div>
                <div className="input-group">
                    <label htmlFor="password">Password</label>
                    <input
                    onChange={(e)=>{setPassword(e.target.value)}}
                     type="password" id="password" placeholder="Enter password"/>
                </div>
                <button className='button primary-button'>Login</button>
            </form>

            <p>Dont't have an account? <Link to={"/register"}>Register</Link></p>
        </div>
       </main>
    )
}

export default Login;