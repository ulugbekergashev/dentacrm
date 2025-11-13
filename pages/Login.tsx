import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts';
import { Button, Input } from '../components/Shared';
import { User } from '../types';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin@nurstom.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
        const user: User = await login(username, password);
        // Navigate based on user role
        if (user.role === 'superadmin') {
            navigate('/superadmin/dashboard');
        } else {
            navigate('/dashboard');
        }
    } catch (err) {
        setError(err instanceof Error ? err.message : "Noma'lum xatolik");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-primary p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-6 animate-scale-in">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">DentaCRM</h1>
            <p className="text-gray-500">Klinikangizni oson boshqaring</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Email"
            type="email"
            id="username"
            placeholder="Masalan: admin@nurstom.com"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <div className="relative">
            <Input
              label="Parol"
              type={showPassword ? 'text' : 'password'}
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">Meni eslab qol</label>
            </div>
            <div className="text-sm">
              <a href="#" className="font-medium text-primary hover:text-blue-700">Parolni unutdingizmi?</a>
            </div>
          </div>
          
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
