export default async function UsersPage() {
    const res = await fetch('https://saas-api-production-ab2b.up.railway.app/users', {
      cache: 'no-store'
    })
    const users = await res.json()
  
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-blue-500 mb-6">Kullanıcılar</h1>
        {users.map((user: any) => (
          <div key={user.id} className="p-4 mb-3 bg-gray-800 rounded-lg">
            <p className="text-white font-bold">{user.name}</p>
            <p className="text-gray-400">{user.email}</p>
          </div>
        ))}
      </div>
    )
  }