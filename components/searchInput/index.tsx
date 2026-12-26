import { useCallback, type JSX } from 'react'
import { Input, InputProps } from '@heroui/input'
import { SearchIcon } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

interface SearchInputProps {
  variant?: InputProps['variant']
  placeholder?: string
  ariaLabel?: string
  className?: string
  value?: string
  inputWrapperClassName?: string
  inputClassName?: string
  handleSearch: (value: string) => Promise<void> | void
  onValueChange?: (value: string) => void
}

function SearchInput({
  variant,
  placeholder = 'Buscar...',
  ariaLabel = 'Search',
  className,
  value,
  inputWrapperClassName,
  inputClassName,
  handleSearch,
  onValueChange,
}: SearchInputProps): JSX.Element {
  const handleKeyDown = useCallback(
    async (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter') return

      event.preventDefault()
      await handleSearch(event.currentTarget.value)
    },
    [handleSearch]
  )

  return (
    <Input
      isClearable
      aria-label={ariaLabel}
      className={className}
      classNames={{
        inputWrapper: twMerge(
          'h-11 border-2 border-divider bg-content1 shadow-none hover:border-default-300 group-data-[focus=true]:border-primary',
          inputWrapperClassName
        ),
        input: twMerge('text-sm', inputClassName),
        clearButton: 'text-default-600',
      }}
      labelPlacement="outside"
      placeholder={placeholder}
      radius="md"
      startContent={
        <SearchIcon
          className="pointer-events-none flex-shrink-0 text-default-500"
          size={18}
        />
      }
      type="search"
      value={value}
      variant={variant}
      onClear={async () => {
        onValueChange?.('')
        await handleSearch('')
      }}
      onKeyDown={handleKeyDown}
      onValueChange={onValueChange}
    />
  )
}

export default SearchInput
