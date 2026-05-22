import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../stores/authStore';
import { LockClosedRegular, PersonRegular, SpinnerIosRegular } from '@fluentui/react-icons';

interface LoginFormInputs {
  username: string;
  password:  string;
}

export const LoginScreen: React.FC = () => {
  const login = useAuthStore((state) => state.login);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>();

  const onSubmit = async (data: LoginFormInputs) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const success = await login(data.username, data.password);
      if (!success) {
        setAuthError('Invalid username or password. Please try again.');
      }
    } catch (err) {
      setAuthError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-100 p-4">
      {/* Login Card Container */}
      <div className="w-full max-w-md bg-white border border-gray-300 shadow-lg flex flex-col select-none">
        
        {/* Top Header Bar with Accent Color */}
        <div className="bg-primary text-white p-6 flex flex-col">
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 border-2 border-white flex items-center justify-center font-bold text-sm bg-primary-dark">
              A
            </div>
            <span className="text-xl font-bold tracking-tight">ADONIS</span>
          </div>
          <span className="text-xs text-green-100 mt-1 uppercase tracking-widest font-semibold">
            Personnel Manager — Web Portal
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-800 leading-tight">Log In to Your Account</h2>
            <p className="text-xs text-gray-500 mt-1">Enter your credentials below to access maritime modules.</p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs font-medium">
              {authError}
            </div>
          )}

          {/* Username Input */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <PersonRegular className="h-4 w-4" />
              </span>
              <input
                type="text"
                {...register('username', { required: 'Username is required' })}
                disabled={isSubmitting}
                className="w-full border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-primary focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                placeholder="Enter username"
                autoComplete="username"
              />
            </div>
            {errors.username && (
              <p className="text-xs text-red-600 font-medium mt-1">{errors.username.message}</p>
            )}
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <LockClosedRegular className="h-4 w-4" />
              </span>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                disabled={isSubmitting}
                className="w-full border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-primary focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                placeholder="Enter password"
                autoComplete="current-password"
              />
            </div>
            {errors.password && (
              <p className="text-xs text-red-600 font-medium mt-1">{errors.password.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 px-4 text-sm transition-colors duration-150 flex items-center justify-center space-x-2 disabled:bg-green-800 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <SpinnerIosRegular className="animate-spin h-4 w-4" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Bottom Banner with Credentials Hint */}
        <div className="bg-gray-50 border-t border-gray-200 px-8 py-4 text-xs text-gray-600 flex flex-col space-y-1.5">
          <span className="font-semibold text-gray-700">Pre-seeded Mock Credentials:</span>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-gray-500">
            <div>
              <span className="text-gray-700 font-medium">Administrator:</span>
              <br />
              User: <span className="bg-gray-200 px-1 font-bold">admin</span>
              <br />
              Pass: <span className="bg-gray-200 px-1 font-bold">password</span>
            </div>
            <div>
              <span className="text-gray-700 font-medium">Viewer (Read-only):</span>
              <br />
              User: <span className="bg-gray-200 px-1 font-bold">viewer</span>
              <br />
              Pass: <span className="bg-gray-200 px-1 font-bold">password</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
