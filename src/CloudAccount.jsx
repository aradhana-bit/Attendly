import React,{useEffect,useState} from "react";
import {authClient} from "./lib/auth.js";
const API="https://ep-floral-shadow-bimmnshj.apirest.c-5.ap-southeast-1.aws.neon.tech/neondb/rest/v1/classberry_user_data";
export default function CloudAccount({snapshot,onRestore}) {
  const [session,setSession]=useState(null);
  const [open,setOpen]=useState(false);
  const [mode,setMode]=useState("signin");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [name,setName]=useState("");
  const [otp,setOtp]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [syncState,setSyncState]=useState("Local only");
  const [hasSynced,setHasSynced]=useState(false);
  const snapshotJson=JSON.stringify(snapshot);
  useEffect(()=>{authClient.getSession().then(({data})=>{if(data?.user){setSession(data);setHasSynced(false);setSyncState("Connected");}}).catch(()=>{});},[]);
  useEffect(()=>{
    if(!session?.user||!hasSynced)return;
    const timer=setTimeout(async()=>{
      try{
        setSyncState("Syncing…");
        const tokenResult=await authClient.token();
        if(tokenResult.error||!tokenResult.data?.token)throw new Error("Session refresh needed");
        await writeCloud(tokenResult.data.token,JSON.parse(snapshotJson));
        setSyncState("Synced");
      }catch(error){setSyncState("Sync needed");setMessage(error.message||"Automatic sync failed. Use Sync now to retry.");}
    },1200);
    return ()=>clearTimeout(timer);
  },[session?.user?.id,hasSynced,snapshotJson]);
  async function submit(e){
    e.preventDefault();setBusy(true);setMessage("");
    try{
      if(mode==="verify"){
        const verified=await authClient.emailOtp.verifyEmail({email,otp:otp.trim()});
        if(verified.error)throw new Error(verified.error.message||"That code could not be verified. Check it and try again.");
        const current=await authClient.getSession();
        if(current.data?.user){setSession(current.data);setHasSynced(false);setSyncState("Connected");setMessage("Email verified! Your ClassBerry account is ready. Sync your data below.");}
        else setMessage("Email verified! Now sign in with your email and password.");
        setMode("signin");setOtp("");setPassword("");
      }else{
        const result=mode==="signup"?await authClient.signUp.email({email,password,name:name.trim()||email.split("@")[0]}):await authClient.signIn.email({email,password});
        if(result.error){
          const msg=result.error.message||"Authentication failed";
          if(mode==="signin"&&/not verified|email.*verification|verify.*email/i.test(msg)){
            const sent=await authClient.emailOtp.sendVerificationOtp({email,type:"email-verification"});
            if(sent.error)throw new Error(sent.error.message||msg);
            setMode("verify");setMessage("We sent a fresh 6-digit verification code to your email.");
            return;
          }
          throw new Error(msg);
        }
        const current=await authClient.getSession();
        if(current.data?.user){setSession(current.data);setHasSynced(false);setSyncState("Connected");setMessage("Account connected. Sync your ClassBerry data below.");}
        else if(mode==="signup"){setMode("verify");setMessage("We sent a 6-digit verification code to your email. Enter it below to activate your account.");}
        else setMessage("Sign-in complete. If verification is still pending, request a new code.");
      }
    }catch(error){setMessage(error.message||"Something went wrong.");}
    finally{setBusy(false);}
  }
  async function resendCode(){
    setBusy(true);setMessage("");
    try{const result=await authClient.emailOtp.sendVerificationOtp({email,type:"email-verification"});if(result.error)throw new Error(result.error.message||"Could not resend code.");setMessage("A fresh verification code has been sent.");}
    catch(error){setMessage(error.message||"Could not resend code.");}
    finally{setBusy(false);}
  }
  async function sync(){
    if(!session?.user){setOpen(true);return;}
    setBusy(true);setMessage("");
    try{
      const tokenResult=await authClient.token();
      if(tokenResult.error)throw new Error(tokenResult.error.message||"Could not refresh your secure session.");
      const token=tokenResult.data?.token;
      if(!token)throw new Error("Your session needs refreshing. Please sign in again.");
      const headers={Authorization:"Bearer "+token,Accept:"application/json"};
      const response=await fetch(API+"?select=data&user_id=eq."+encodeURIComponent(session.user.id),{headers});
      if(!response.ok)throw new Error("Could not read cloud data ("+response.status+").");
      const rows=await response.json();
      const localHasData=(snapshot.subjects||[]).length>0;
      if(rows.length&&rows[0].data){
        const cloud=rows[0].data;
        if(localHasData){
          const restore=window.confirm("ClassBerry found data in the cloud and on this device. Choose OK to load cloud data on this device, or Cancel to keep this device's data and upload it to the cloud.");
          if(restore)onRestore(cloud);
          else await writeCloud(token);
        }else onRestore(cloud);
      }else await writeCloud(token);
      setHasSynced(true);setSyncState("Synced");setMessage("Your ClassBerry data is synced to the cloud.");
    }catch(error){setSyncState("Sync needed");setMessage(error.message||"Sync failed.");}
    finally{setBusy(false);}
  }
  async function writeCloud(token,data=snapshot){
    const payload={user_id:session.user.id,data,updated_at:new Date().toISOString()};
    const response=await fetch(API+"?on_conflict=user_id",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(payload)});
    if(!response.ok)throw new Error("Could not save cloud data ("+response.status+").");
  }
  async function signOut(){await authClient.signOut();setSession(null);setHasSynced(false);setSyncState("Local only");setMessage("Signed out. Your data remains saved on this device.");}
  return <div className="cloud-account">
    {session?.user?<><span className="cloud-user">{session.user.email||"Account"} · {syncState}</span><button className="secondary-button cloud-button" onClick={sync} disabled={busy}>{busy?"Syncing…":"Sync now"}</button><button className="secondary-button cloud-button" onClick={signOut}>Sign out</button></>:<button className="secondary-button cloud-button" onClick={()=>setOpen(true)}>Connect cloud</button>}
    {open&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false);}}><section className="modal cloud-modal"><div className="modal-heading"><div><span className="eyebrow">CLASSBERRY CLOUD</span><h2>{mode==="signup"?"Create your account":"Welcome back"}</h2></div><button className="close-button" onClick={()=>setOpen(false)}>×</button></div><p className="cloud-intro">Keep your attendance and Berry Buddy settings available across your devices.</p><form onSubmit={submit}>{mode==="signup"&&<label>Your name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}<label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" readOnly={mode==="verify"}/></label>{mode==="verify"?<label>6-digit verification code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="Enter code from email"/></label>:<label>Password<input type="password" minLength="8" autoComplete={mode==="signup"?"new-password":"current-password"} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>}<button className="primary-button cloud-submit" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":mode==="verify"?"Verify email":"Sign in"}</button></form>{mode==="verify"?<button className="text-button cloud-switch" onClick={resendCode} disabled={busy}>Didn't receive a code? Resend</button>:<button className="text-button cloud-switch" onClick={()=>{setMode(mode==="signup"?"signin":"signup");setMessage("");}}>{mode==="signup"?"Already have an account? Sign in":"New to ClassBerry? Create an account"}</button>}{message&&<p className="cloud-message" role="status">{message}</p>}<p className="cloud-footnote">Your existing local attendance is kept. The first sync asks before choosing between local and cloud data.</p></section></div>}
  </div>;
}
