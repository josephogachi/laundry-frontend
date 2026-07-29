'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    password_confirmation: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/customer/register', formData);
      
      // Save token and customer data
      localStorage.setItem('auth_token', response.data.access_token);
      localStorage.setItem('customer_data', JSON.stringify(response.data.customer));

      // Redirect to the customer dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    
      
        
          WashConnect
          Create an Account
          Join us to manage your laundry easily
        

        {error && (
          
            {error}
          
        )}

        
          
            Full Name
            
          

          
            Phone Number
            
          

          
            Password
            
          

          
            Confirm Password
            
          

          
            {loading ? 'Creating Account...' : 'Sign Up'}
          
        

        
          Already have an account?{' '}
          
            Log in here
          
        
      
    
  );
}