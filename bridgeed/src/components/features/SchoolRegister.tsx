import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { Play, School, Users, BookOpen, GraduationCap, ArrowRight, Check } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import { Card, CardHeader, CardContent } from '../primitives';
import { useAppStore } from '../../stores/appStore';
import { useCreateSchool } from '../../hooks/useApi';

interface SchoolForm {
  name: string;
  type: 'public' | 'model_c' | 'private';
  emis_number: string;
  dbe_number: string;
  province: string;
  region: string;
  email: string;
  phone: string;
}

const provinces = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 
  'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape'
];

const regions = [
  'Johannesburg', 'Ekurhuleni', 'Tshwane', 'Cape Town', 'eThekwini',
  'Nelson Mandela Bay', 'Other Metro', 'Rural'
];

const schoolTypes = [
  { value: 'public', label: 'Public School', description: 'Government Quintile 1-3' },
  { value: 'model_c', label: 'Model C School', description: 'Formerly state-aided' },
  { value: 'private', label: 'Private School', description: 'Independent school' }
];

export function SchoolRegister() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [navVisible, setNavVisible] = useState(true);
  const { register, handleSubmit, formState: { errors } } = useForm<SchoolForm>();
  const setSchool = useAppStore((s) => s.setSchool);
  const setUser = useAppStore((s) => s.setUser);
  const createSchool = useCreateSchool();

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > previous && latest > 50) {
      setNavVisible(false);
    } else {
      setNavVisible(true);
    }
  });

  const onSubmit = async (data: SchoolForm) => {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    
    const school = {
      ...data,
      slug: `${slug}-${Date.now()}`,
      is_giver: true,
      is_receiver: true
    };
    
    try {
      await createSchool.mutateAsync(school as any);
      setSchool(school as any);
      setUser({
        id: 'demo-user',
        email: data.email,
        first_name: 'Demo',
        last_name: 'User',
        role: 'admin',
        school_id: 'demo-school',
        created_at: new Date().toISOString()
      });
      setStep(3);
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-surface selection:bg-secondary/10 selection:text-secondary selection:bg-secondary/10 selection:text-secondary">
      {/* Editorial Header */}
      <motion.header 
        initial={{ y: 0 }}
        animate={{ y: navVisible ? 0 : -100 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="glass-floating fixed top-0 inset-x-0 z-40 mx-4 mt-4 backdrop-blur-md"
      >
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-4 group cursor-pointer">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center transition-all group-hover:scale-105">
              <img src="/logo_v2.svg" alt="Kganya Logo" className="w-6 h-6 object-contain brightness-0 invert" />
            </div>
            <div className="flex flex-col -gap-1">
              <span className="text-lg font-serif font-bold tracking-tight text-primary leading-none">Kganya</span>
              <span className="text-[10px] font-mono tracking-[0.2em] text-secondary uppercase font-bold">Edu Bridge</span>
            </div>
          </Link>
          <div className="text-[10px] font-mono tracking-widest text-primary/40 uppercase font-black">
            Portal Access / 2026
          </div>
        </div>
      </motion.header>

      <main className="max-w-4xl mx-auto px-6 pt-40 pb-20">
        {step === 1 && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-16">
              <span className="font-mono text-secondary text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Institutional Intake</span>
              <h1 className="text-5xl md:text-6xl font-serif font-black text-primary mb-6 leading-[1.1]">
                Register Your <br/><span className="italic text-secondary">School.</span>
              </h1>
              <p className="text-lg text-on-surface-variant max-w-md mx-auto leading-relaxed">
                Connect your institution to the Reciprocal Academic Pulse and start sharing verified resources.
              </p>
            </div>

            <div className="grid gap-6">
              {schoolTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setStep(2)}
                  className="group w-full p-8 text-left bg-surface-container-low rounded-2xl border border-transparent hover:border-secondary/20 hover:bg-surface-container transition-all shadow-ambient-lg hover-lift"
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                       <span className="font-mono text-secondary text-[10px] uppercase tracking-widest block opacity-60 group-hover:opacity-100 transition-opacity">Category Selection</span>
                       <h3 className="text-3xl font-serif font-bold text-primary tracking-tight group-hover:text-secondary transition-colors">{type.label}</h3>
                       <p className="text-on-surface-variant font-sans">{type.description}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-all">
                      <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="mt-16 pt-8 border-t border-primary/5 text-center">
               <p className="text-sm text-on-surface-variant font-sans">
                 Already registered? <Link to="/login" className="text-secondary font-bold hover:underline">Access Portal</Link>
               </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="max-w-2xl mx-auto animate-fade-in">
             <div className="mb-12">
                <Button variant="ghost" className="p-0 text-secondary hover:bg-transparent flex items-center gap-2 group mb-8" onClick={() => setStep(1)}>
                  <ArrowRight className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-1" />
                  <span className="text-xs font-mono font-black uppercase tracking-widest">Back to Selection</span>
                </Button>
                <h2 className="text-4xl font-serif font-black text-primary mb-2">Institutional Details</h2>
                <p className="text-on-surface-variant">Provide verified credentials to establish your exchange profile.</p>
             </div>

             <div className="bg-surface-container-lowest p-10 rounded-3xl shadow-ambient border border-primary/5">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <Input
                      label="School Name"
                      {...register('name', { required: 'School name is required' })}
                      error={errors.name?.message}
                      className="bg-surface focus-ghost"
                    />
                    
                    <div>
                      <label className="block text-xs font-mono font-black uppercase tracking-widest text-primary/60 mb-3">
                        Province
                      </label>
                      <select
                        {...register('province', { required: 'Province is required' })}
                        className="w-full px-4 py-3 bg-surface border-none rounded-xl focus-ghost text-primary text-sm font-sans"
                      >
                        <option value="">Select Province</option>
                        {provinces.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      {errors.province && (
                        <p className="mt-2 text-[10px] font-mono uppercase tracking-wider text-red-500">{errors.province.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-xs font-mono font-black uppercase tracking-widest text-primary/60 mb-3">
                        Region
                      </label>
                      <select
                        {...register('region', { required: 'Region is required' })}
                        className="w-full px-4 py-3 bg-surface border-none rounded-xl focus-ghost text-primary text-sm font-sans"
                      >
                        <option value="">Select Region</option>
                        {regions.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                      {errors.region && (
                        <p className="mt-2 text-[10px] font-mono uppercase tracking-wider text-red-500">{errors.region.message}</p>
                      )}
                    </div>

                    <Input
                      label="EMIS Number"
                      {...register('emis_number')}
                      placeholder="e.g. 123456"
                      className="bg-surface focus-ghost"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <Input
                      label="School Email"
                      type="email"
                      {...register('email', { required: 'Email is required' })}
                      error={errors.email?.message}
                      className="bg-surface focus-ghost"
                    />

                    <Input
                      label="Phone Number"
                      type="tel"
                      {...register('phone')}
                      placeholder="+27..."
                      className="bg-surface focus-ghost"
                    />
                  </div>

                  <div className="pt-8">
                    <Button type="submit" size="lg" className="w-full btn-primary-editorial h-16 text-xs uppercase tracking-[0.2em] font-black border-none" isLoading={createSchool.isPending}>
                      Formalize Registration
                    </Button>
                    <p className="text-center text-[10px] font-mono text-primary/30 uppercase tracking-[0.15em] mt-6">
                      Bespoke Verification Process Required
                    </p>
                  </div>
                </form>
             </div>
          </div>
        )}

        {step === 3 && (
          <div className="max-w-xl mx-auto text-center py-20 animate-scale-in">
            <div className="w-24 h-24 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-12 shadow-ambient">
              <Check className="w-12 h-12 text-secondary" />
            </div>
            <h2 className="text-5xl font-serif font-black text-primary mb-6">
              Reciprocity <br/><span className="text-secondary italic">Confirmed.</span>
            </h2>
            <p className="text-xl text-on-surface-variant font-sans leading-relaxed mb-12 max-w-sm mx-auto">
              Welcome to Kganya Edu Bridge. Your institution is now part of the sovereign exchange network.
            </p>
            <Button size="lg" className="btn-primary-editorial px-16 h-16 border-none text-xs uppercase tracking-widest font-black" onClick={() => navigate('/')}>
              Enter Exchange Portal
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}