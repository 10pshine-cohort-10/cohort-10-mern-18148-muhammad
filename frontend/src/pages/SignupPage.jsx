import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import AuthCard from '../components/auth/AuthCard.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import PasswordInput from '../components/common/PasswordInput.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { signupSchema } from '../schemas/auth.schema.js';
import { applyServerError } from '../utils/applyServerError.js';

const FIELDS = ['name', 'email', 'password', 'confirmPassword'];

export default function SignupPage() {
  const { signup } = useAuth();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await signup(values);
    } catch (error) {
      // 409 = the email is already in use, so show it under the email field too.
      if (error.response?.status === 409) {
        setError('email', { message: 'Email already registered' });
      }
      setServerError(applyServerError(error, setError, FIELDS));
    }
  };

  return (
    <AuthCard
      title="Sign up"
      serverError={serverError}
      footer={{
        text: 'Already registered?',
        to: '/login',
        label: 'Log in',
        state: location.state,
      }}
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
