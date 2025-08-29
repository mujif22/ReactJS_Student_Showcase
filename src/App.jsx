import React, { useEffect, useMemo, useReducer, useRef, useState, createContext, useContext, useCallback } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Sun, Moon, LayoutDashboard, ListChecks, Users2, Settings as SettingsIcon, Trash2, Plus, CheckCircle2, Circle, Save, X, Rocket } from 'lucide-react'
import { Button } from './components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/Card'
import { Input } from './components/ui/Input'
import { Label } from './components/ui/Label'
import { Switch } from './components/ui/Switch'
import { Badge } from './components/ui/Badge'

function clsx(...xs){ return xs.filter(Boolean).join(' ') }

function useLocalStorage(key, initial){
  const [value, setValue] = useState(()=>{
    try{ const raw = localStorage.getItem(key); return raw? JSON.parse(raw) : (typeof initial==='function'? initial(): initial) }catch{ return typeof initial==='function'? initial(): initial }
  })
  useEffect(()=>{ try{ localStorage.setItem(key, JSON.stringify(value)) }catch{} }, [key, value])
  return [value, setValue]
}
function useDebouncedValue(value, delay=300){
  const [debounced, setDebounced] = useState(value)
  useEffect(()=>{ const id = setTimeout(()=>setDebounced(value), delay); return ()=>clearTimeout(id) }, [value, delay])
  return debounced
}
function usePrevious(v){ const ref = useRef(); useEffect(()=>{ ref.current = v }, [v]); return ref.current }

const ThemeContext = createContext()
function useTheme(){ return useContext(ThemeContext) }
function ThemeProvider({children}){
  const [theme, setTheme] = useLocalStorage('theme', 'light')
  useEffect(()=>{
    const root = document.documentElement
    if(theme==='dark') root.classList.add('dark'); else root.classList.remove('dark')
  }, [theme])
  const toggle = ()=> setTheme(t=>t==='dark'?'light':'dark')
  const value = {theme, toggle}
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

const ToastContext = createContext({ show: ()=>{} })
function useToast(){ return useContext(ToastContext) }
function ToastProvider({children}){
  const [toasts, setToasts] = useState([])
  const show = useCallback((msg, type='info')=>{
    const id = crypto.randomUUID()
    setToasts(ts=>[...ts, {id, msg, type}])
    setTimeout(()=> setToasts(ts=> ts.filter(t=>t.id!==id)), 2500)
  }, [])
  return (<ToastContext.Provider value={{show}}>
    {children}
    <div className='toast'>
      <AnimatePresence>
        {toasts.map(t=>(
          <motion.div key={t.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} className={clsx('toast-item', t.type==='error'?'toast-error': t.type==='success'?'toast-success':'toast-info')}>{t.msg}</motion.div>
        ))}
      </AnimatePresence>
    </div>
  </ToastContext.Provider>)
}

const TaskFilters = { ALL:'all', ACTIVE:'active', DONE:'done' }
function tasksReducer(state, action){
  switch(action.type){
    case 'add': return [...state, { id: crypto.randomUUID(), title: action.title, done:false, createdAt: Date.now(), priority: action.priority || 'medium' }]
    case 'toggle': return state.map(t=> t.id===action.id? {...t, done:!t.done}: t)
    case 'remove': return state.filter(t=> t.id!==action.id)
    case 'edit': return state.map(t=> t.id===action.id? {...t, title: action.title}: t)
    case 'clearCompleted': return state.filter(t=> !t.done)
    default: return state
  }
}

const monthlyData = Array.from({length:12}).map((_,i)=>({ month: new Date(2025,i,1).toLocaleString('en',{month:'short'}), tasks: Math.round(6 + Math.sin(i/2)*5 + i/3)}))
const seedStudents = [
  { id:1, name:'Asha', grade:86, major:'CS' },
  { id:2, name:'Bala', grade:74, major:'Math' },
  { id:3, name:'Chirag', grade:92, major:'Physics' },
  { id:4, name:'Diya', grade:68, major:'Chem' },
]

function Stat({label, value, hint, icon:Icon}){
  return (
    <div className='card'>
      <div className='card-header'>
        <div className='small'>{label}</div>
        {Icon && <Icon size={16} />}
      </div>
      <div className='card-content'>
        <div style={{fontSize:22, fontWeight:600}}>{value}</div>
        {hint && <div className='small mt-2'>{hint}</div>}
      </div>
    </div>
  )
}

function Dashboard(){
  const [quote, setQuote] = useState({ text: 'Learning never exhausts the mind.', author: 'Leonardo da Vinci' })
  const { show } = useToast()
  useEffect(()=>{ (async ()=>{ try{ const r = await fetch('https://api.quotable.io/random'); const d = await r.json(); setQuote({text:d.content, author:d.author}) }catch{} })() }, [])
  return (
    <div className='grid grid-3'>
      <Stat label='Active Tasks' value='7' hint='Keep pushing!' icon={Rocket} />
      <Stat label='Completed' value='42' hint='Great pace this month' icon={CheckCircle2} />
      <Stat label='Focus Streak' value='5 days' hint="Don't break the chain" icon={Sun} />
      <div className='card' style={{gridColumn:'1 / -1'}}>
        <div className='card-header'><div style={{fontWeight:600}}>Productivity Trend <span className='badge'>Demo</span></div></div>
        <div className='card-content' style={{height:260}}>
          <ResponsiveContainer width='100%' height='100%'>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='month' /><YAxis /><Tooltip />
              <Line type='monotone' dataKey='tasks' strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className='card' style={{gridColumn:'1 / -1'}}>
        <div className='card-content'>
          <blockquote style={{fontStyle:'italic', fontSize:18}}>“{quote.text}”</blockquote>
          <div className='small' style={{textAlign:'right', marginTop:8}}>— {quote.author}</div>
          <Button className='mt-4' onClick={()=>show('Quote copied!', 'success')}>Nice! ✨</Button>
        </div>
      </div>
    </div>
  )
}

function Students(){
  const [q, setQ] = useState('')
  const debounced = useDebouncedValue(q, 200)
  const filtered = useMemo(()=> seedStudents.filter(s=> s.name.toLowerCase().includes(debounced.toLowerCase())), [debounced])
  const avg = useMemo(()=> (seedStudents.reduce((a,s)=>a+s.grade,0)/seedStudents.length).toFixed(1), [])
  return (
    <div className='card'>
      <div className='card-header'><div style={{fontWeight:600}}>Students</div></div>
      <div className='card-content'>
        <div className='flex items-center gap-3 mb-4'>
          <Input placeholder='Search by name…' value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:260}} />
          <span className='badge'>Avg Grade: {avg}</span>
        </div>
        <ul className='list'>
          {filtered.map(s=>(
            <li key={s.id} className='mb-4 flex items-center justify-between'>
              <div>
                <div style={{fontWeight:500}}>{s.name}</div>
                <div className='small'>Major: {s.major}</div>
              </div>
              <span className='badge' style={{background: s.grade>=75? '#05966922':'#b4530922', borderColor: s.grade>=75? '#059669':'#b45309'}}>{s.grade}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function TaskManager(){
  const inputRef = useRef(null)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [filter, setFilter] = useState(TaskFilters.ALL)
  const [tasks, dispatch] = useReducer(tasksReducer, [], ()=>{
    try{ return JSON.parse(localStorage.getItem('tasks')||'[]') }catch{ return [] }
  })
  const prevLen = usePrevious(tasks.length)
  const { show } = useToast()
  useEffect(()=>{ localStorage.setItem('tasks', JSON.stringify(tasks)) }, [tasks])
  useEffect(()=>{ if(prevLen!==undefined && tasks.length>prevLen) show('Task added', 'success') }, [tasks.length])
  const filtered = tasks.filter(t=> filter===TaskFilters.ALL? true : filter===TaskFilters.DONE? t.done : !t.done)
  const add = ()=>{ if(!title.trim()) return; dispatch({type:'add', title:title.trim(), priority}); setTitle(''); inputRef.current?.focus() }
  return (
    <div className='card'>
      <div className='card-header'><div style={{fontWeight:600}}><span className='mr-2'><svg width='0' height='0'/></span>Tasks</div></div>
      <div className='card-content'>
        <div className='flex gap-3 mb-4'>
          <Input ref={inputRef} placeholder='Add a task…' value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=> e.key==='Enter' && add()} />
          <select value={priority} onChange={e=>setPriority(e.target.value)}>
            <option value='low'>Low</option><option value='medium'>Medium</option><option value='high'>High</option>
          </select>
          <Button onClick={add}><Plus size={16}/>Add</Button>
          <Button variant='secondary' onClick={()=>dispatch({type:'clearCompleted'})}><Trash2 size={16}/>Clear Done</Button>
        </div>
        <div className='flex gap-2 mb-4'>
          {Object.values(TaskFilters).map(f=>(<Button key={f} variant={filter===f?'default':'secondary'} onClick={()=>setFilter(f)}>{f}</Button>))}
        </div>
        <ul className='list'>
          <AnimatePresence>
            {filtered.map(t=>(
              <motion.li key={t.id} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} className='mb-2 flex items-center gap-3'>
                <button className='icon-btn' onClick={()=>dispatch({type:'toggle', id:t.id})} aria-label='toggle'>
                  {t.done? <CheckCircle2 size={18} color='#059669'/> : <Circle size={18} color='#9ca3af'/>}
                </button>
                <TaskTitle task={t} onEdit={(title)=>dispatch({type:'edit', id:t.id, title})} />
                <span className='badge' style={{background: t.priority==='high'? '#e11d4822' : t.priority==='low'? '#f1f5f9' : undefined, borderColor: t.priority==='high'? '#e11d48' : '#e2e8f0'}}>{t.priority}</span>
                <div style={{marginLeft:'auto'}}>
                  <Button variant='destructive' size='icon' onClick={()=>dispatch({type:'remove', id:t.id})}><Trash2 size={16}/></Button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  )
}

function TaskTitle({task, onEdit}){
  const [isEdit, setIsEdit] = useState(false)
  const [val, setVal] = useState(task.title)
  const save = ()=>{ if(val.trim()) onEdit(val.trim()); setIsEdit(false) }
  return (
    <div style={{flex:1}}>
      {isEdit? (
        <div className='flex items-center gap-2'>
          <Input value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=> e.key==='Enter'? save() : e.key==='Escape'? setIsEdit(false): null } />
          <Button size='icon' onClick={save}><Save size={16}/></Button>
          <Button size='icon' variant='secondary' onClick={()=>setIsEdit(false)}><X size={16}/></Button>
        </div>
      ) : (
        <button onClick={()=>setIsEdit(true)} className={clsx(task.done && 'line-through')}>{task.title}</button>
      )}
    </div>
  )
}

function SettingsPage(){
  const { theme, toggle } = useTheme()
  const { show } = useToast()
  const [autoPlay, setAutoPlay] = useLocalStorage('autoPlay', true)
  return (
    <div className='card'>
      <div className='card-header'><div style={{fontWeight:600}}>Settings</div></div>
      <div className='card-content'>
        <div className='flex items-center justify-between mb-4'>
          <div><Label>Theme</Label><div className='small'>Switch between light and dark</div></div>
          <Button variant='secondary' onClick={toggle}>{theme==='dark'? <Sun size={16}/> : <Moon size={16}/>}{theme==='dark'? ' Light' : ' Dark'}</Button>
        </div>
        <div className='flex items-center justify-between mb-4'>
          <div><Label>Autoplay Animations</Label><div className='small'>Saved in localStorage</div></div>
          <Switch checked={autoPlay} onCheckedChange={setAutoPlay} />
        </div>
        <Button onClick={()=>show('Settings saved', 'success')}><Save size={16} className='mr-2'/>Save</Button>
      </div>
    </div>
  )
}

function Sidebar(){
  return (
    <aside className='sidebar' style={{width:'100%', maxWidth:240}}>
      <nav className='grid' style={{gap:8}}>
        <NavLink to='/' end className={({isActive})=> clsx('navlink', isActive && 'active')}><LayoutDashboard size={16}/>Dashboard</NavLink>
        <NavLink to='/students' className={({isActive})=> clsx('navlink', isActive && 'active')}><Users2 size={16}/>Students</NavLink>
        <NavLink to='/tasks' className={({isActive})=> clsx('navlink', isActive && 'active')}><ListChecks size={16}/>Tasks</NavLink>
        <NavLink to='/settings' className={({isActive})=> clsx('navlink', isActive && 'active')}><SettingsIcon size={16}/>Settings</NavLink>
      </nav>
    </aside>
  )
}

function HeaderBar(){
  const { theme } = useTheme()
  return (
    <header className='app'>
      <div className='flex items-center gap-2'>
        <span className='icon-btn' style={{background:'#111827', color:'#fff'}}><Rocket size={16}/></span>
        <h1 style={{fontWeight:600}}>React Skills Showcase</h1>
      </div>
      <span className='badge'>Theme: {theme}</span>
    </header>
  )
}

function Layout({children}){
  return (
    <div style={{minHeight:'100vh'}}>
      <HeaderBar />
      <div className='container' style={{display:'grid', gap:16, gridTemplateColumns:'1fr'}}>
        <div style={{display:'grid', gap:16, gridTemplateColumns:'1fr'}}>
          <div style={{display:'grid', gap:16, gridTemplateColumns:'1fr 3fr'}}>
            <Sidebar />
            <main className='card'><div className='card-content'>{children}</div></main>
          </div>
        </div>
      </div>
      <footer className='app'>Built with React Hooks, Context, Reducer, Router, Framer Motion, and Recharts.</footer>
    </div>
  )
}

function AppRoutes(){
  const routes = [
    { path:'/', element:<Dashboard/> },
    { path:'/students', element:<Students/> },
    { path:'/tasks', element:<TaskManager/> },
    { path:'/settings', element:<SettingsPage/> },
  ]
  return (
    <AnimatePresence mode='wait'>
      <Routes>
        {routes.map(r=>(
          <Route key={r.path} path={r.path} element={<motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>{r.element}</motion.div>} />
        ))}
      </Routes>
    </AnimatePresence>
  )
}

export default function App(){
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <Layout>
            <AppRoutes />
          </Layout>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  )
}
