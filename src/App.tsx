import { useEffect, useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, ChevronRight, GraduationCap, LockKeyhole, LogOut, Moon, Sun, Users } from 'lucide-react'
import { stages, lockedStages, type StudentProfile } from './data/curriculum'
import { createTimetable } from './lib/timetable'
import { fetchStudentProfile, saveStudentProfile } from './lib/profile'
import { hasSupabase, supabase } from './lib/supabase'
import type { Session } from '@supabase/supabase-js'

const PROFILE_KEY = 'blueprint-academy-profile'
type Screen = 'home' | 'classroom' | 'timetable' | 'progress' | 'teachers' | 'journey'
const readLocalProfile = (): StudentProfile | null => {
  try { const saved = localStorage.getItem(PROFILE_KEY); return saved ? JSON.parse(saved) as StudentProfile : null } catch { return null }
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!hasSupabase)
  const [profile, setProfile] = useState<StudentProfile | null>(hasSupabase ? null : readLocalProfile())
  const [profileReady, setProfileReady] = useState(!hasSupabase)
  const [authError, setAuthError] = useState('')
  const [dark, setDark] = useState(() => localStorage.getItem('blueprint-theme') === 'dark')
  const [screen, setScreen] = useState<Screen>('home')
  const [lessonDone, setLessonDone] = useState(() => localStorage.getItem('blueprint-topic-done') === 'true')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('blueprint-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return
      if (error) setAuthError(error.message)
      setSession(data.session)
      setAuthReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setProfile(null)
      setProfileReady(!next)
      setAuthError('')
    })
    return () => { alive = false; subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!supabase || !session?.user.id) return
    let alive = true
    setProfileReady(false)
    fetchStudentProfile(session.user.id).then((value) => {
      if (alive) setProfile(value)
    }).catch((error: Error) => {
      if (alive) setAuthError(`Could not load your saved profile: ${error.message}`)
    }).finally(() => { if (alive) setProfileReady(true) })
    return () => { alive = false }
  }, [session?.user.id])

  const completeOnboarding = async (next: StudentProfile) => {
    if (supabase && session) {
      try { await saveStudentProfile(session.user.id, next) }
      catch (error) { setAuthError(`Profile could not be saved: ${(error as Error).message}`); return }
    } else {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next))
    }
    setProfile(next)
  }

  if (!authReady || !profileReady) return <LoadingScreen />
  if (hasSupabase && !session) return <AuthScreen dark={dark} setDark={setDark} error={authError} setError={setAuthError} />
  if (!profile) return <Onboarding dark={dark} setDark={setDark} onComplete={completeOnboarding} />

  const nav: { id: Screen; title: string; Icon: typeof BookOpen }[] = [
    { id: 'home', title: 'Home', Icon: GraduationCap }, { id: 'classroom', title: 'Classroom', Icon: BookOpen },
    { id: 'timetable', title: 'Timetable', Icon: CalendarDays }, { id: 'progress', title: 'Progress', Icon: CheckCircle2 },
    { id: 'teachers', title: 'Teachers', Icon: Users }, { id: 'journey', title: 'Journey', Icon: LockKeyhole },
  ]
  return <div className="min-h-screen bg-slate-50 text-ink dark:bg-[#071426] dark:text-slate-100">
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0b1b31]/95"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-navy text-white"><GraduationCap/></span><div><p className="text-[10px] font-bold uppercase tracking-[.25em] text-blueprint">Blueprint Academy</p><p className="text-sm font-bold">Student Portal</p></div></div><div className="flex items-center gap-3"><span className="hidden text-sm font-semibold sm:block">{profile.studentName}</span>{hasSupabase&&<button aria-label="Sign out" onClick={()=>supabase?.auth.signOut()} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700"><LogOut size={17}/></button>}<button aria-label="Toggle theme" onClick={()=>setDark(!dark)} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></div></header>
    <div className="mx-auto grid max-w-7xl md:grid-cols-[210px_1fr]"><nav className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto border-t border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0b1b31] md:sticky md:top-[65px] md:h-[calc(100vh-65px)] md:flex-col md:border-0 md:border-r md:p-3">{nav.map(({id,title,Icon})=><button key={id} onClick={()=>setScreen(id)} className={`flex min-w-[65px] flex-1 flex-col items-center gap-1 rounded-lg px-2 py-2 text-[10px] font-semibold md:flex-row md:gap-3 md:px-3 md:py-3 md:text-sm ${screen===id?'bg-blue-50 text-blueprint dark:bg-slate-800 dark:text-blue-300':'text-slate-500'}`}><Icon size={18}/>{title}</button>)}</nav>
    <main className="blueprint-grid min-h-[calc(100vh-65px)] px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-9">
      {screen==='home'&&<><Eyebrow>YOUR ACADEMY · STAGE 0</Eyebrow><h1 className="mt-2 text-3xl font-bold md:text-4xl">Welcome, {profile.studentName}.</h1><p className="mt-2 text-slate-600 dark:text-slate-300">One clear objective at a time. Today, build a strong number sense.</p><div className="mt-6 grid gap-3 sm:grid-cols-3"><Metric title="Current stage" value="Foundation" note="Stage 0 · 3–6 months"/><Metric title="Study target" value={`${profile.dailyHours} hrs / day`} note={`${profile.availableDays.length} available days`}/><Metric title="Current topic" value={lessonDone?'Lesson complete':'Number sense'} note="Mathematics · Mr. Carter"/></div><section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b31] md:p-7"><Eyebrow>NEXT LESSON · MATHEMATICS</Eyebrow><h2 className="mt-2 text-2xl font-bold">Numbers as building blocks</h2><p className="mt-2 max-w-xl text-sm text-slate-500">Explore how numbers help us measure and design the things around us.</p><button onClick={()=>setScreen('classroom')} className="mt-5 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white">{lessonDone?'Review lesson':'Enter classroom'} <ChevronRight className="inline" size={16}/></button></section><h2 className="mb-3 mt-6 text-lg font-bold">Current curriculum</h2><div className="grid gap-3 sm:grid-cols-2">{stages[0].courses.map((course,i)=><div key={course.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1b31]"><span className="font-bold text-blueprint">{String(i+1).padStart(2,'0')}</span><div className="flex-1"><p className="font-bold">{course.title}</p><p className="text-xs text-slate-500">{course.subjects.length} small topics planned</p></div>{i===0?<CheckCircle2 size={17} className="text-emerald-600"/>:<LockKeyhole size={16} className="text-slate-400"/>}</div>)}</div></>}
      {screen==='classroom'&&<Classroom name={profile.studentName} onDone={()=>{setLessonDone(true);localStorage.setItem('blueprint-topic-done','true')}} done={lessonDone}/>}
      {screen==='timetable'&&<><PageTitle eyebrow="MRS. REED · STUDY PLAN" title="Your weekly timetable"/><p className="mt-2 text-sm text-slate-500">Planned around your {profile.preferredTime.toLowerCase()} preference.</p><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{createTimetable(profile.availableDays,profile.preferredTime).map(item=><article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1b31]"><div className="flex justify-between"><b>{item.day}</b><span className="text-xs font-bold text-blueprint">{item.time}</span></div><p className="mt-3 text-sm">{item.title}</p><p className="mt-2 text-xs capitalize text-slate-500">{item.type} · {item.status}</p></article>)}</div><p className="mt-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-900 dark:bg-slate-800 dark:text-blue-100">Demo schedule only. Persisted schedules need the database migration.</p></>}
      {screen==='progress'&&<><PageTitle eyebrow="ACADEMIC RECORD" title="Progress & mastery"/><div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b31]"><b>Stage 0 · Foundation and Catch-up</b><p className="mt-2 text-sm text-slate-500">No progress is awarded automatically. Assessments are required to record mastery.</p><div className="mt-4 h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-2 rounded-full bg-blueprint ${lessonDone?'w-[8%]':'w-0'}`}/></div><p className="mt-2 text-xs text-slate-500">{lessonDone?'Lesson completed; quiz required':'No topics completed'}</p></div></>}
      {screen==='teachers'&&<><PageTitle eyebrow="FACULTY" title="Meet your teachers"/><div className="mt-5 grid gap-3 sm:grid-cols-2">{[['Mr. David Carter','Mathematics','Calm, patient, step-by-step explanations.'],['Dr. Emily Brooks','Physics and Chemistry','Curious, experimental, grounded in everyday science.'],['Ms. Sophie Turner','Technical Drawing and CAD','Creative, visual, connects art to engineering.'],['Prof. James Wilson','Mechanical Engineering','Practical, machine-focused engineering lessons.'],['Mrs. Anna Reed','Academic Director and Study Coach','Warm but firm. Supports planning and progress.'],['Academy Faculty','Engineering electives','Revealed as you advance.']].map(([n,s,d])=><article key={n} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b31]"><Eyebrow>{s}</Eyebrow><h2 className="mt-2 font-bold">{n}</h2><p className="mt-1 text-sm text-slate-500">{d}</p></article>)}</div><p className="mt-4 text-xs text-slate-500">Teacher interactions are currently scripted examples, not live AI conversations.</p></>}
      {screen==='journey'&&<><PageTitle eyebrow="UNLOCK THROUGH ACHIEVEMENT" title="Academic journey"/><div className="mt-5 space-y-3"><article className="rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-900 dark:bg-[#0b1b31]"><Eyebrow>CURRENT DESTINATION · AVAILABLE</Eyebrow><h2 className="mt-1 text-xl font-bold">Stage 0 — Foundation and Catch-up</h2><p className="mt-1 text-sm text-slate-500">Build the mathematical and scientific foundations for engineering.</p></article>{lockedStages.map(item=><article key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 opacity-70 dark:border-slate-800 dark:bg-[#0b1b31]"><div><Eyebrow>{item.label}</Eyebrow><h2 className="mt-1 font-bold">{item.title}</h2><p className="mt-1 text-sm text-slate-500">Details concealed until prerequisites are met.</p></div><LockKeyhole size={20}/></article>)}</div></>}
    </main></div></div>
}
function LoadingScreen(){return <main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center dark:bg-[#071426] dark:text-white"><p>Loading your Blueprint Academy record…</p></main>}
function Eyebrow({children}:{children:React.ReactNode}) { return <p className="text-xs font-bold uppercase tracking-[.18em] text-blueprint">{children}</p> }
function PageTitle({eyebrow,title}:{eyebrow:string;title:string}) { return <><Eyebrow>{eyebrow}</Eyebrow><h1 className="mt-2 text-3xl font-bold">{title}</h1></> }
function Metric({title,value,note}:{title:string;value:string;note:string}) { return <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1b31]"><p className="text-xs text-slate-500">{title}</p><p className="mt-1 text-lg font-bold">{value}</p><p className="mt-1 text-xs text-slate-500">{note}</p></article> }

function AuthScreen({dark,setDark,error,setError}:{dark:boolean;setDark:(value:boolean)=>void;error:string;setError:(value:string)=>void}) {
 const [mode,setMode]=useState<'login'|'signup'>('signup');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('')
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(!supabase)return;setBusy(true);setError('');setMessage('');try{const result=mode==='signup'?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(mode==='signup'&&!result.data.session)setMessage('Check your email to confirm your account, then return to sign in.')}catch(err){setError((err as Error).message)}finally{setBusy(false)}}
 return <main className="blueprint-grid flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-[#071426] dark:text-white"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0b1b31]"><div className="flex items-center justify-between"><div><Eyebrow>BLUEPRINT ACADEMY</Eyebrow><h1 className="mt-2 text-2xl font-bold">{mode==='signup'?'Create your account':'Welcome back'}</h1></div><button aria-label="Toggle theme" onClick={()=>setDark(!dark)} className="rounded-lg border p-2 dark:border-slate-700">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div><p className="mt-2 text-sm text-slate-500">Your academic record is private to your account.</p><form onSubmit={submit} className="mt-5 space-y-4"><label className="block text-sm font-bold">Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"/></label><label className="block text-sm font-bold">Password<input required minLength={8} type="password" autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"/></label>{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}{message&&<p role="status" className="text-sm text-emerald-700">{message}</p>}<button disabled={busy} className="w-full rounded-lg bg-navy px-4 py-3 font-bold text-white disabled:opacity-50">{busy?'Please wait…':mode==='signup'?'Create account':'Sign in'}</button></form><button onClick={()=>{setMode(mode==='signup'?'login':'signup');setError('');setMessage('')}} className="mt-4 text-sm font-semibold text-blueprint">{mode==='signup'?'Already registered? Sign in':'Need an account? Sign up'}</button><p className="mt-4 text-xs text-slate-500">Supabase authentication is enabled. Set the project URL and publishable key in your deployment environment.</p></section></main>
}

function Classroom({name,onDone,done}:{name:string;onDone:()=>void;done:boolean}) {
 const [step,setStep]=useState(1);const [answer,setAnswer]=useState('');const [result,setResult]=useState('')
 return <><PageTitle eyebrow="MATHEMATICS · MR. DAVID CARTER" title="Numbers as building blocks"/><p className="mt-2 text-sm text-slate-500">Lesson sequence · Step {step} of 6</p><div className="mt-4 flex gap-1">{[1,2,3,4,5,6].map(n=><div key={n} className={`h-1.5 flex-1 rounded-full ${n<=step?'bg-blueprint':'bg-slate-200 dark:bg-slate-700'}`}/>)}</div><section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b31]">
 {step===1&&<><h2 className="font-bold">1 · Recall</h2><p className="mt-3">Hello, {name}. I’m Mr. Carter. When might you count objects in a drawing or design?</p><Response onContinue={()=>setStep(2)} label="Continue"/></>}
 {step===2&&<><h2 className="font-bold">2 · New idea</h2><p className="mt-3">A number tells us how many things are in a group. A <b>quantity</b> is an amount: how many things, or how much, we have.</p><p className="mt-4 rounded-lg bg-blue-50 p-4 text-sm dark:bg-slate-800">Think of counting the marks in a sketch: each mark adds one to the total.</p><p className="mt-3">{name}, have you understood? Do you have any questions for me?</p><Response onContinue={()=>setStep(3)} label="Show the board"/></>}
 {step===3&&<><h2 className="font-bold">3 · The board</h2><div className="blueprint-grid mt-4 rounded-lg border border-blue-100 p-5 dark:border-slate-700"><b>Problem: 3 marks + 2 marks</b><p className="mt-3 text-2xl">● ● ● + ● ●</p><p className="mt-3">Start with 3. Add 2 more because we are combining the groups. Count: 1, 2, 3, 4, 5.</p><p className="mt-2 text-xl font-bold">3 + 2 = 5</p></div><Response onContinue={()=>setStep(4)} label="Continue"/></>}
 {step===4&&<><h2 className="font-bold">4 · Teacher question</h2><p className="mt-3">Why did we add the two groups instead of subtracting them?</p><textarea className="mt-3 w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700" rows={3} placeholder="Explain in your own words"/><Response onContinue={()=>setStep(5)} label="Try one exercise"/></>}
 {step===5&&<><h2 className="font-bold">5 · Student practice</h2><p className="mt-3">A sketch has 4 blue marks and 3 red marks. How many marks are there altogether?</p><div className="mt-3 flex gap-2">{['6','7','8','12'].map(x=><button key={x} onClick={()=>setAnswer(x)} className={`rounded-lg border px-5 py-2 font-bold ${answer===x?'border-blueprint bg-blue-50 text-blueprint dark:bg-slate-800':'border-slate-300 dark:border-slate-700'}`}>{x}</button>)}</div><button disabled={!answer} onClick={()=>{setResult(answer==='7'?'Correct: 4 + 3 = 7.':'Not quite. Count the 4 marks, then add the 3 marks.');setStep(6)}} className="mt-4 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Check answer</button></>}
 {step===6&&<><h2 className="font-bold">6 · Feedback and homework</h2><p className="mt-3">{result}</p><p className="mt-3 text-sm">Summary: addition combines groups. Homework: draw two groups and write an addition sentence for each.</p><p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">Practice lesson only. No topic unlock is granted here.</p><button disabled={done} onClick={onDone} className="mt-4 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{done?'Lesson recorded':'Record lesson'}</button></>}
 </section></>
}
function Response({onContinue,label}:{onContinue:()=>void;label:string}) { const [value,setValue]=useState('');return <><textarea value={value} onChange={e=>setValue(e.target.value)} className="mt-4 w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700" rows={2} placeholder="Write your response before continuing"/><button disabled={!value.trim()} onClick={onContinue} className="mt-3 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white disabled:opacity-40">{label}</button></> }

function Onboarding({onComplete,dark,setDark}:{onComplete:(p:StudentProfile)=>void;dark:boolean;setDark:(v:boolean)=>void}) {
 const [step,setStep]=useState(0);const [name,setName]=useState('');const [hours,setHours]=useState('2');const [days,setDays]=useState(['Monday','Tuesday','Wednesday','Thursday','Friday']);const [time,setTime]=useState('Evening');const [busy,setBusy]=useState(false);const week=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];const toggle=(d:string)=>setDays(v=>v.includes(d)?v.filter(x=>x!==d):[...v,d])
 const finish=async()=>{if(!name.trim()||!days.length)return;setBusy(true);try{await onComplete({studentName:name.trim(),dailyHours:Number(hours),availableDays:days,preferredTime:time,academicGoal:'Mechanical Engineering',previousBackground:'Visual Art',mathematicsProficiency:'beginner',scienceProficiency:'beginner',currentStageId:'stage-0',currentTopicId:'arithmetic-number-sense'})}finally{setBusy(false)}}
 return <main className="blueprint-grid flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-[#071426] dark:text-white"><section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0b1b31] md:p-8"><div className="mb-6 flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-navy text-white"><GraduationCap/></span><div><Eyebrow>BLUEPRINT ACADEMY</Eyebrow><b>Student admission</b></div></div><button aria-label="Toggle theme" onClick={()=>setDark(!dark)} className="rounded-lg border p-2 dark:border-slate-700">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div><div className="mb-6 flex gap-2">{[0,1,2].map(n=><span key={n} className={`h-1.5 flex-1 rounded-full ${n<=step?'bg-blueprint':'bg-slate-200 dark:bg-slate-700'}`}/>)}</div>
 {step===0&&<><Eyebrow>ACADEMIC ADMISSION</Eyebrow><h1 className="mt-2 text-3xl font-bold">What should we call you?</h1><p className="mt-2 text-sm text-slate-500">Your name will be used in lessons and saved in your student profile.</p><label className="mt-6 block text-sm font-bold">Student name<input autoFocus value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-transparent px-4 py-3 outline-none focus:border-blueprint dark:border-slate-700" placeholder="Enter your name"/></label></>}
 {step===1&&<><Eyebrow>STUDY COMMITMENT</Eyebrow><h1 className="mt-2 text-3xl font-bold">Choose your study rhythm.</h1><label className="mt-5 block text-sm font-bold">Hours per day<select value={hours} onChange={e=>setHours(e.target.value)} className="mt-2 w-full rounded-lg border bg-transparent p-3 dark:border-slate-700">{['1','1.5','2','3','4'].map(x=><option key={x}>{x}</option>)}</select></label><p className="mt-5 text-sm font-bold">Available days</p><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{week.map(d=><button key={d} onClick={()=>toggle(d)} className={`rounded-lg border px-3 py-2 text-sm ${days.includes(d)?'border-blueprint bg-blue-50 font-bold text-blueprint dark:bg-slate-800':'border-slate-200 dark:border-slate-700'}`}>{d}</button>)}</div></>}
 {step===2&&<><Eyebrow>PREFERRED SCHEDULE</Eyebrow><h1 className="mt-2 text-3xl font-bold">When do you prefer to study?</h1><div className="mt-5 grid gap-2">{['Morning','Afternoon','Evening'].map(x=><button key={x} onClick={()=>setTime(x)} className={`rounded-lg border px-4 py-3 text-left ${time===x?'border-blueprint bg-blue-50 font-bold text-blueprint dark:bg-slate-800':'border-slate-200 dark:border-slate-700'}`}>{x}</button>)}</div><p className="mt-4 text-sm text-slate-500">Academic goal: Mechanical Engineering · Background: Visual Art</p></>}
 <div className="mt-8 flex justify-between"><button disabled={!step} onClick={()=>setStep(step-1)} className="px-2 py-2 text-sm font-bold disabled:opacity-30">Back</button>{step<2?<button disabled={(step===0&&!name.trim())||(step===1&&!days.length)} onClick={()=>setStep(step+1)} className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Continue <ChevronRight className="inline" size={16}/></button>:<button disabled={busy} onClick={finish} className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{busy?'Saving…':'Enter Academy'} <ChevronRight className="inline" size={16}/></button>}</div>{!hasSupabase&&<p className="mt-5 text-xs text-slate-500">Demo mode stores your profile on this device. Configure Supabase to enable account-based sync.</p>}</section></main>
}
