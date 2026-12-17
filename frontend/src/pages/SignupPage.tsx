import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import PasswordInput from '../components/common/PasswordInput';
import { useAuth } from '../hooks/useAuth';
import { type SignupFormValues, signupSchema } from '../schemas/auth.schema';
import { applyServerError } from '../utils/applyServerError';
import { getErrorStatus } from '../utils/getErrorMessage';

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
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: SignupFormValues) => {
    setServerError('');
    try {
      await signup(values);
    } catch (error) {
      // 409 = the email is already in use, so show it under the email field too.
      if (getErrorStatus(error) === 409) {
        setError('email', { message: 'Email already registered' });
      }
      setServerError(applyServerError(error, setError, FIELDS));
    }
  };

  return (
    <AuthLayout
      title="Sign up"
      subtitle="Create an account to start writing. It takes less than a minute."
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
        <p className="-mt-2 text-xs text-slate-500">Use at least one letter and one number.</p>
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
    </AuthLayout>
  );
}
