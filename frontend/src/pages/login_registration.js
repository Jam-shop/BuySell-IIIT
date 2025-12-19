import React from 'react';
import { Fragment } from 'react';
import '../App.css'

function Login_Reg() {
    return (
        <Fragment>
            <center>
                <div className='landing_main'>
                    <div className='heading1'>Buy <span className='heading2'>and</span> Sell</div>
                    <div className='heading2'>@ IIITH</div><br />
                    <a href='/login'><button className='major_button'>Log in</button></a><br/>
                    <a href='/signup'><button className='major_button'>Sign up</button></a>
                </div>
            </center>
        </Fragment>
    )
};

export default Login_Reg;