import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import AuthCard from '../components/auth/AuthCard';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import PasswordInput from '../components/common/PasswordInput';
import { useAuth } from '../hooks/useAuth';
import { type LoginFormValues, loginSchema } from '../schemas/auth.schema';
import { applyServerError } from '../utils/applyServerError';

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // PublicRoute redirects as soon as login() has stored the user.
  const onSubmit = async (values: LoginFormValues) => {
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
