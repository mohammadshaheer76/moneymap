'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function InventoryPage() {
  const supabase = createClient()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('inventory')
        .select('*')
        .eq('user_id', user.id)
        .order('purchase_date', { ascending: false })

      setItems(data || [])
      setLoading(false)
    }
    fetchInventory()
  }, [supabase])

  const formatPKR = (n: number) => `PKR ${Math.round(n).toLocaleString('en-PK')}`
  const totalValue = items.reduce((acc, item) => acc + Number(item.purchase_price || 0), 0)

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Inventory</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track the things you own and their value.</p>
        </div>
        
        <div className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg">
          <p className="text-sm font-medium text-blue-100">Total Item Value</p>
          <p className="text-2xl font-bold">{formatPKR(totalValue)}</p>
        </div>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading inventory...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-500">Aapki inventory khali hai. Expenses page se koi asset add karein.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl">
                  📦
                </div>
                <span className="text-xs font-bold px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md">
                  {item.category || 'General'}
                </span>
              </div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{item.item_name}</h3>
              <p className="text-sm text-gray-500 mb-4">{item.description || 'No description'}</p>
              
              <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-800">
                <div>
                  <p className="text-xs text-gray-500">Purchased</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{item.purchase_date}</p>
                </div>
                <p className="font-bold text-emerald-600 dark:text-emerald-400"> 
                  {formatPKR(item.purchase_price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
