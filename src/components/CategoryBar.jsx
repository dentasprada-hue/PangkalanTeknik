const icons = {
  Semua: '🛍️',
  Eksterior: '🚐',
  Interior: '🪑',
  Kelistrikan: '💡',
  Mesin: '⚙️',
}

export default function CategoryBar({ categories, category, onChange }) {
  return (
    <div className="category-bar">
      <div className="container category-inner">
        {categories.map((item) => (
          <button
            key={item}
            className={`category-pill ${category === item ? 'active' : ''}`}
            onClick={() => onChange(item)}
          >
            <span>{icons[item] || '🔧'}</span>
            {item}
          </button>
        ))}
      </div>
    </div>
  )
}
