import { useLocation } from 'react-router-dom'

const SearchResults = () => {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const query = params.get('q') || ''
  const category = params.get('category') || 'all'

  return (
    <section className="search-results-page">
      <h1>Search Results</h1>
      <p>
        Searching for <strong>{query || 'everything'}</strong> in <strong>{category}</strong>.
      </p>
    </section>
  )
}

export default SearchResults
