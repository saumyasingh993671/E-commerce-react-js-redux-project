import { mockData } from './mockData'

// simple mapping of mockData items to category slugs for fallback usage
// This is intentionally small/sample data — extend as needed
const findByIds = (ids) => mockData.filter((p) => ids.includes(p.id))

export const categoryMock = {
  electronics: findByIds([1, 3, 7, 8]),
  fashion: findByIds([5, 6, 7, 9, 10]),
  home: findByIds([2, 5, 10]),
  'mens-clothing': findByIds([10,5,3]),
  'mens-shoes': findByIds([7,8]),
  'womens-clothing': findByIds([2,9,1]),
  'womens-shoes': findByIds([5,7]),
  sports: findByIds([3, 7]),
}

export default categoryMock
