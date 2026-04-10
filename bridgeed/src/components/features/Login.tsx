import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { LogIn, ArrowRight, Shield, Sparkles } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import { useAppStore } from '../../stores/appStore';

export function Login() {
  const navigate = useNavigate();
  const { setUser, setSchool } = useAppStore();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data: any) => {
    // Demo login logic
    if (data.email && data.password) {
      const demoUser = {
        id: 'demo-user',
        email: data.email,
        first_name: 'Kganya',
        last_name: 'Member',
        role: 'admin' as const,
        school_id: 'demo-school',
        created_at: new Date().toISOString()
      };
      const demoSchool = {
        id: 'demo-school',
        name: 'Kganya Academy',
        slug: 'kganya-academy',
        type: 'private' as const,
        region: 'Johannesburg',
        province: 'Gauteng',
        is_giver: true,
        is_receiver: true,
        created_at: new Date().toISOString()
      };
      setUser(demoUser);
      setSchool(demoSchool);
      navigate('/');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-surface selection:bg-secondary/10 selection:text-secondary flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        {/* Branding */}
        <div className="text-center mb-12 animate-fade-in">
          <Link to="/" className="inline-flex items-center gap-4 group mb-8">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center transition-all group-hover:scale-105">
              <img src="/logo_v2.svg" alt="Kganya Logo" className="w-8 h-8 object-contain brightness-0 invert" />
            </div>
            <div className="text-left">
              <span className="text-xl font-serif font-bold tracking-tight text-primary block leading-none">Kganya</span>
              <span className="text-xs font-mono tracking-widest text-secondary uppercase font-bold">Edu Bridge</span>
            </div>
          </Link>
          <h1 className="text-4xl font-serif font-black text-primary mb-2">Portal Access</h1>
          <p className="text-on-surface-variant font-sans">Enter the sovereign exchange network.</p>
        </div>

        <div className="bg-surface-container-low p-10 rounded-3xl shadow-ambient border border-primary/5 animate-scale-in">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-mono uppercase tracking-wider font-bold text-center">
                {error}
              </div>
            )}
            
            <Input
              label="Institutional Email"
              type="email"
              {...register('email', { required: 'Email is required' })}
              placeholder="admin@school.za"
              className="bg-surface focus-ghost shadow-inner-soft"
              error={errors.email?.message as string}
            />

            <Input
              label="Password"
              type="password"
              {...register('password', { required: 'Password is required' })}
              placeholder="••••••••"
              className="bg-surface focus-ghost shadow-inner-soft"
              error={errors.password?.message as string}
            />

            <div className="pt-4">
              <Button type="submit" size="lg" className="w-full btn-primary-editorial h-14 text-xs uppercase tracking-widest font-black border-none flex items-center justify-center gap-2 group">
                Authenticate Access
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </form>

          <div className="mt-10 pt-8 border-t border-primary/5 space-y-4">
            <Link to="/register" className="flex items-center justify-between group p-4 rounded-2xl hover:bg-surface-container transition-colors">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-secondary" />
                <span className="text-sm font-sans text-primary">Need an institutional account?</span>
              </div>
              <ArrowRight className="w-4 h-4 text-secondary opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </Link>
            
            <div className="flex items-center gap-3 p-4">
              <Shield className="w-5 h-5 text-primary/30" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-primary/40">Secure Academic Node</span>
            </div>
          </div>
        </div>
        
        <div className="text-center mt-8">
           <Link to="/" className="text-xs font-mono font-bold text-primary/40 uppercase tracking-widest hover:text-secondary transition-colors">← Back to Grounds</Link>
        </div>
      </div>
    </div>
  );
}
