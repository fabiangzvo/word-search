import { useCallback, type JSX } from 'react'
import { Input, InputProps } from '@heroui/input'
import { SearchIcon } from 'lucide-react'

interface SearchInputProps {
  variant?: InputProps['variant']
  placeholder?: string
  ariaLabel?: string
  className?: string
  handleSearch: (value: string) => Promise<void> | void
  onValueChange?: (value: string) => void
}

function SearchInput({
  variant,
  placeholder = 'Buscar...',
  ariaLabel = 'Search',
  className,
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
        inputWrapper:
          'h-11 border-2 border-divider bg-content1 shadow-none hover:border-default-300 group-data-[focus=true]:border-primary',
        input: 'text-sm',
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
