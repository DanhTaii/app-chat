import {forwardRef, type InputHTMLAttributes} from 'react'
import './Input.scss'

type InputProps = InputHTMLAttributes<HTMLInputElement>

const Input = forwardRef<HTMLInputElement, InputProps>(
    function Input(
        { type = 'text', className = '', ...props },
        ref
    ) {
      const baseClass = type === 'checkbox' || type === 'radio'
          ? 'form-check-input'
          : 'form-control'

      return (
          <input
              ref={ref}
              type={type}
              className={`${baseClass} ${className}`.trim()}
              {...props}
          />
      )
    }
)

export default Input;
