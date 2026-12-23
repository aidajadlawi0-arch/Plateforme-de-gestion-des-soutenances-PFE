import React, { useState } from 'react'
import { Navigate } from "react-router-dom"
import axios from "axios"
import image from "../assets/inpt.png"
import graduation from '../assets/pexels-pavel-danilyuk-7944065.jpg'

function Registre() {
  const [nom, setNom] = useState('')
 
  const [filier, setFilier] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('')
  const [redirect, setRedirect] = useState(false)

  const regist = async (e) => {
    e.preventDefault()

    if (confirmPassword !== password) {
      alert("Mot de passe non confirmé")
      return
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/registre",
        {
          nom,
         
          filier,
          email,
          password,
          role,
        }
      )

      if (res.status === 200) {
        alert("Inscription réussie 🎉")
        setRedirect(true)
      }
    } catch (err) {
      console.error(err)
      alert("Utilisateur déjà existant")
    }
  }

  if (redirect) {
    return <Navigate to="/" />
  }

  return (
    <div className='flex h-[100vh]'>
      <div className='lg:w-[60%] w-[100%]'>
        

        <div className='flex flex-col justify-center items-center h-[70vh]'>
          <h2 className='text-2xl text-sky-600'>REGISTRATION</h2>
          <p className='py-3 text-xl font-medium'>
            veuillez saisir vos coordonnées
          </p>

          <form
            className='flex flex-col justify-center items-center gap-y-3 h-[70%]'
            onSubmit={regist}
          >
            <div className='flex flex-col gap-y-2 gap-x-2 lg:flex-row'>
              <input
                placeholder='Nom'
                className='border-sky-600 border-2 rounded-lg pl-2 h-9'
                value={nom}
                onChange={e => setNom(e.target.value)}
                required
              />
              
            </div>

            <input
              placeholder='Fillière'
              className='border-sky-600 border-2 rounded-lg pl-2 h-9 w-[100%]'
              value={filier}
              onChange={e => setFilier(e.target.value)}
              required
            />

            <input
              placeholder='Email'
              className='border-sky-600 border-2 rounded-lg pl-2 h-9 w-[100%]'
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <input
              placeholder='Mot de passe'
              type='password'
              className='border-sky-600 border-2 rounded-lg pl-2 h-9 w-[100%]'
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <input
              placeholder='Confirmer mot de passe'
              type='password'
              className='border-sky-600 border-2 rounded-lg pl-2 h-9 w-[100%]'
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
            <input
              placeholder='role'
              
              className='border-sky-600 border-2 rounded-lg pl-2 h-9 w-[100%]'
              value={role}
              onChange={e => setRole(e.target.value)}
              required
            />

            <button
              className='bg-sky-600 text-white p-2 rounded-xl mt-3'
              type='submit'
            >
              Créer un compte
            </button>
          </form>
        </div>
      </div>

      <div className='backimage lg:w-[50%] w-full bg-cover mix-blend-overlay flex justify-center text-center items-center'>
        <div className='w-[70%] h-[80%] flex justify-center text-center items-center'>
          <div className='font-semibold text-white text-[50px]'>
            Un pas plus prés de votre PFE ...Un pas vers votre Graduation
          </div>
        </div>
      </div>
    </div>
  )
}

export default Registre
