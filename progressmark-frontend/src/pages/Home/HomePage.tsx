import React from 'react';
import Layout from '../../components/common/Layout';
import Hero from './components/Hero';
import Features from './components/Features';
import About from './components/About';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import WhyChooseUs from './components/WhyChooseUs';
import FAQ from './components/FAQ';
import CTA from './components/CTA';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const HomePage: React.FC = () => {
  useDocumentTitle('Trang chủ');
  
  return (
    <Layout>
      <Hero />
      <About />
      <Features />
      <WhyChooseUs />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTA />
    </Layout>
  );
};

export default HomePage;
