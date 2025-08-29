import React from 'react'
export const Input = React.forwardRef(function Input({ className='', ...props }, ref){
  return <input ref={ref} type="text" className={['', className].join(' ')} {...props} />
})
