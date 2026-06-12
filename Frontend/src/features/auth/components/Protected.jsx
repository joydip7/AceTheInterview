import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";


import React from 'react'

const Protected = ({children}) => {

    const {loading, user} = useAuth();


    if(loading){
        return (
            <main className="global-loader-container">
                <div className="global-spinner"></div>
                <h2 className="global-loader-text">Loading Workspace...</h2>
            </main>
        )
    }
    if(!user){
        return <Navigate to={"/login"}/>
    }
    return children;
}

export default Protected