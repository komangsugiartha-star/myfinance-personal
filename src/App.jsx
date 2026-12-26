
import React, { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import {
  LayoutDashboard, Wallet, ArrowLeftRight,
  PiggyBank, TrendingUp, CreditCard,
  BarChart3, Plus, LogOut, Menu, X
} from 'lucide-react'

const money = n => new Intl.NumberFormat('id-ID',{
  style:'currency',currency:'IDR',maximumFractionDigits:0
}).format(Number(n||0))

export default function App(){
  const [user,setUser]=useState(null)
  const [loading,setLoading]=useState(true)
  const [page,setPage]=useState('Dashboard')
  const [accounts,setAccounts]=useState([])
  const [transactions,setTransactions]=useState([])
  const [debts,setDebts]=useState([])
  const [showForm,setShowForm]=useState(false)
  const [mobileMenu,setMobileMenu]=useState(false)
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [type,setType]=useState('expense')
  const [amount,setAmount]=useState('')
  const [description,setDescription]=useState('')
  const [accountId,setAccountId]=useState('')
  const [error,setError]=useState('')

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{
      setUser(data.session?.user||null)
      setLoading(false)
    })
    const {data:{subscription}}=supabase.auth.onAuthStateChange(
      (_event,session)=>setUser(session?.user||null)
    )
    return ()=>subscription.unsubscribe()
  },[])

  useEffect(()=>{
    if(user) loadData()
  },[user])

  async function loadData(){
    const [a,t,d]=await Promise.all([
      supabase.from('account_balances').select('*'),
      supabase.from('transactions').select('*')
        .order('transaction_date',{ascending:false}).limit(30),
      supabase.from('debt_balances').select('*')
    ])
    if(a.error||t.error||d.error){
      setError(a.error?.message||t.error?.message||d.error?.message)
      return
    }
    setAccounts(a.data||[])
    setTransactions(t.data||[])
    setDebts(d.data||[])
  }

  async function login(e){
    e.preventDefault()
    setError('')
    const {error}=await supabase.auth.signInWithPassword({
      email,password
    })
    if(error)setError(error.message)
  }

  async function register(e){
    e.preventDefault()
    setError('')
    const {error}=await supabase.auth.signUp({
      email,password
    })
    if(error)setError(error.message)
    else setError('Periksa email untuk konfirmasi pendaftaran.')
  }

  async function addTransaction(e){
    e.preventDefault()
    if(!accountId)return setError('Pilih rekening terlebih dahulu.')
    const {error}=await supabase.from('transactions').insert({
      user_id:user.id,
      account_id:accountId,
      type,
      amount:Number(amount),
      description,
      transaction_date:new Date().toISOString().slice(0,10)
    })
    if(error)return setError(error.message)
    setShowForm(false)
    setAmount('')
    setDescription('')
    await loadData()
  }

  const total=accounts.reduce((s,a)=>s+Number(a.current_balance||0),0)
  const income=transactions.filter(t=>t.type==='income')
    .reduce((s,t)=>s+Number(t.amount),0)
  const expense=transactions.filter(t=>t.type==='expense')
    .reduce((s,t)=>s+Number(t.amount),0)
  const debt=debts.reduce((s,d)=>s+Number(d.remaining_amount||0),0)

  const navigation=[
    ['Dashboard',LayoutDashboard],
    ['Transaksi',ArrowLeftRight],
    ['Rekening',Wallet],
    ['Tabungan',PiggyBank],
    ['Investasi',TrendingUp],
    ['Hutang',CreditCard],
    ['Laporan',BarChart3]
  ]

  if(loading)return <div className="loading">Memuat MyFinance...</div>

  if(!user)return(
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={login}>
        <div className="brand-mark">M</div>
        <p className="eyebrow">PERSONAL FINANCE</p>
        <h1>MyFinance</h1>
        <p className="muted">Kelola keuanganmu dalam satu aplikasi.</p>
        <label>Email</label>
        <input type="email" required value={email}
          onChange={e=>setEmail(e.target.value)}/>
        <label>Password</label>
        <input type="password" required value={password}
          onChange={e=>setPassword(e.target.value)}/>
        {error&&<p className="alert">{error}</p>}
        <button className="primary full">Masuk</button>
        <button type="button" className="text-button"
          onClick={register}>Buat akun baru</button>
      </form>
    </div>
  )

  return(
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu?'show':''}`}>
        <div className="side-brand">
          <div className="brand-mark small">M</div>
          <b>MyFinance</b>
          <button className="close-nav" onClick={()=>setMobileMenu(false)}>
            <X/>
          </button>
        </div>
        <p className="side-label">MENU UTAMA</p>
        {navigation.map(([name,Icon])=>(
          <button key={name}
            className={`nav-item ${page===name?'active':''}`}
            onClick={()=>{setPage(name);setMobileMenu(false)}}>
            <Icon size={19}/>{name}
          </button>
        ))}
        <button className="nav-item logout"
          onClick={()=>supabase.auth.signOut()}>
          <LogOut size={19}/> Keluar
        </button>
      </aside>

      {mobileMenu&&<div className="scrim"
        onClick={()=>setMobileMenu(false)}/>}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-btn"
            onClick={()=>setMobileMenu(true)}><Menu/></button>
          <div>
            <span className="eyebrow">KEUANGAN PRIBADI</span>
            <h2>{page}</h2>
          </div>
        </header>

        <div className="content">
          {error&&<div className="alert">{error}</div>}

          {page==='Dashboard'&&<>
            <div className="welcome-row">
              <div><h1>Ringkasan Keuangan</h1>
                <p className="muted">Kondisi keuanganmu saat ini</p>
              </div>
              <button className="primary"
                onClick={()=>setShowForm(true)}>
                <Plus size={17}/> Transaksi
              </button>
            </div>

            <div className="balance-card">
              <span>Total saldo rekening</span>
              <h1>{money(total)}</h1>
              <small>Rupiah · IDR</small>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>Pemasukan</span><h3>{money(income)}</h3>
              </div>
              <div className="stat-card">
                <span>Pengeluaran</span><h3>{money(expense)}</h3>
              </div>
              <div className="stat-card">
                <span>Total hutang</span><h3>{money(debt)}</h3>
              </div>
              <div className="stat-card">
                <span>Rekening</span><h3>{accounts.length}</h3>
              </div>
            </div>
          </>}

          {page==='Transaksi'&&<>
            <div className="section-head">
              <h1>Riwayat transaksi</h1>
              <button className="primary"
                onClick={()=>setShowForm(true)}>
                <Plus size={17}/> Tambah
              </button>
            </div>
            {transactions.map(t=>(
              <div className="transaction-row" key={t.id}>
                <div className="row-main">
                  <b>{t.description||t.type}</b>
                  <small>{t.transaction_date}</small>
                </div>
                <strong>{money(t.amount)}</strong>
              </div>
            ))}
          </>}

          {page==='Rekening'&&<>
            <h1>Rekening</h1>
            {accounts.map(a=>(
              <div className="panel" key={a.account_id}>
                <b>{a.name}</b>
                <h3>{money(a.current_balance)}</h3>
              </div>
            ))}
          </>}

          {page==='Hutang'&&<>
            <h1>Daftar hutang</h1>
            {debts.map(d=>(
              <div className="panel" key={d.id}>
                <b>{d.debt_name}</b>
                <p>{d.creditor_name}</p>
                <h3>{money(d.remaining_amount)}</h3>
                <small>Jatuh tempo: {d.due_date||'-'}</small>
              </div>
            ))}
          </>}

          {['Tabungan','Investasi','Laporan'].includes(page)&&(
            <div className="panel">
              <h3>{page}</h3>
              <p className="muted">Modul ini akan diaktifkan pada tahap berikutnya.</p>
            </div>
          )}

          {showForm&&<div className="modal-backdrop">
            <form className="modal" onSubmit={addTransaction}>
              <div className="section-head">
                <h3>Tambah transaksi</h3>
                <button type="button"
                  onClick={()=>setShowForm(false)}>Tutup</button>
              </div>
              <label>Jenis transaksi</label>
              <select value={type}
                onChange={e=>setType(e.target.value)}>
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
              <label>Nominal (Rp)</label>
              <input type="number" min="1" required
                value={amount}
                onChange={e=>setAmount(e.target.value)}/>
              <label>Rekening</label>
              <select required value={accountId}
                onChange={e=>setAccountId(e.target.value)}>
                <option value="">Pilih rekening</option>
                {accounts.map(a=>(
                  <option key={a.account_id} value={a.account_id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <label>Catatan</label>
              <input value={description}
                onChange={e=>setDescription(e.target.value)}/>
              <button className="primary full">Simpan transaksi</button>
            </form>
          </div>}
        </div>
      </main>
    </div>
  )
}
