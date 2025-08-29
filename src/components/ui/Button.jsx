import React from 'react'
export function Button({ children, variant='default', size='default', className='', ...props }){
  const classes = [
    'btn',
    variant==='secondary' && 'secondary',
    variant==='destructive' && 'destructive',
    size==='icon' && 'icon-btn',
    className
  ].filter(Boolean).join(' ')
  return <button className={classes} {...props}>{children}</button>
}
