import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import AuthCard from '../components/auth/AuthCard.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import PasswordInput from '../components/common/PasswordInput.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { loginSchema } from '../schemas/auth.schema.js';
import { applyServerError } from '../utils/applyServerError.js';

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // PublicRoute redirects as soon as login() has stored the user.
  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
    } catch (error) {
      setServerError(applyServerError(error, setError, ['email', 'password']));
    }
  };

  return (
    <AuthCard
      title="Log in"
      serverError={serverError}
      footer={{
        text: 'No account yet?',
        to: '/signup',
        label: 'Create an account',
        state: location.state,
      }}
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}
