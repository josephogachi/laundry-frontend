'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/customer/login', {
        phone,
        password,
      });

      // Save token and customer data (must match the keys used in api.ts)
      localStorage.setItem('auth_token', response.data.access_token);
      localStorage.setItem('customer_data', JSON.stringify(response.data.customer));

      // Redirect to the customer dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    
      
        
          WashConnect
          Welcome Back
          Sign in to manage your laundry orders
        

        {error && (
          
            {error}
          
        )}

        
          
            Phone Number
             setPhone(e.target.value)}
            />
          

          
            Password
             setPassword(e.target.value)}
            />
          

          
            {loading ? 'Signing in...' : 'Sign In'}
          
        

        
          Don't have an account?{' '}
          
            Register here
          
        
      
    
  );
}