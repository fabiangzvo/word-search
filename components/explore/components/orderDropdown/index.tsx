import { type JSX } from 'react'
import { Select, SelectItem } from '@heroui/select'
import type { SharedSelection } from '@heroui/system'

import type { OrderOption } from '../../types'

interface OrderDropdownProps {
  onChange: (value: SharedSelection) => void
  value: OrderOption
}

function OrderDropdown({ onChange, value }: OrderDropdownProps): JSX.Element {
  return (
    <Select
      aria-label="Ordenar"
      className="w-52"
      classNames={{
        trigger:
          'h-11 min-h-11 rounded-xl border-2 border-divider bg-content1 shadow-none data-[hover=true]:border-default-300 data-[open=true]:border-primary data-[focus=true]:border-primary',
        value: 'text-sm text-foreground',
        selectorIcon: 'text-default-600',
      }}
      disallowEmptySelection
      radius="md"
      selectedKeys={[value]}
      variant="bordered"
      onSelectionChange={onChange}
    >
      <SelectItem key="newest">Más recientes</SelectItem>
      <SelectItem key="oldest">Más antiguas</SelectItem>
      <SelectItem key="title">Nombre, de la A a la Z</SelectItem>
    </Select>
  )
}

export default OrderDropdown
