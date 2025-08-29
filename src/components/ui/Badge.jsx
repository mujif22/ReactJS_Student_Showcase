import React from 'react'
export function Badge({children, className='', variant='default'}){
  return <span className={['badge', className].join(' ')}>{children}</span>
}
