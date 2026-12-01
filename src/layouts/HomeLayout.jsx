import React from 'react';
import NavBar from '../components/layout/NavBar';
import Footer from "../components/layout/Footer";
import { Outlet } from 'react-router-dom';

const HomeLayout = () => {
    return (
        <div>
            <NavBar></NavBar>
            <div>
                <Outlet></Outlet>
            </div>
            <Footer></Footer>
        </div>
    );
};

export default HomeLayout;