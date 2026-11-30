import { Armchair, BusFront, Cog, LayoutGrid, Lightbulb, Wrench } from 'lucide-react'

const icons = {
  Semua: LayoutGrid,
  Eksterior: BusFront,
  Interior: Armchair,
  Kelistrikan: Lightbulb,
  Mesin: Cog,
}

export default function CategoryBar({ categories, category, onChange }) {
  return (
    <div className="category-bar">
      <div className="container category-inner">
        {categories.map((item) => {
          const Icon = icons[item] || Wrench
          return (
            <button
              key={item}
              className={`category-pill ${category === item ? 'active' : ''}`}
              onClick={() => onChange(item)}
            >
              <Icon size={16} strokeWidth={1.9} />
              {item}
            </button>
          )
        })}
      </div>
    </div>
  )
}
