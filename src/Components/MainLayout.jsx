import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ImpersonationBanner from './ImpersonationBanner';
import authService from '../services/auth';

const MainLayout = () => {
  const isImpersonating = authService.isImpersonating();

  return (
    <>
      <ImpersonationBanner />
      <Navbar />
      {/* pt accounts for navbar (~64-80px) + banner (48px) when impersonating */}
      <main className={isImpersonating ? 'pt-32 sm:pt-36' : 'pt-16 sm:pt-20'}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default MainLayout;

