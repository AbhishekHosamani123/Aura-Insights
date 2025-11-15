import { User, Mail, Calendar, Building } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

function Profile() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Please log in to view your profile.
        </p>
      </div>
    )
  }

  // Get initials for avatar
  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div className="animate-slide-down">
        <h1 className="text-4xl font-bold gradient-text mb-2">Profile</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          View and manage your profile information
        </p>
      </div>

      <div className="card-gradient animate-scale-in">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
          <div className="relative">
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary-600 via-primary-500 to-cyan-600 flex items-center justify-center text-white text-4xl font-bold shadow-xl shadow-primary-500/30">
              {initials}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-green-500 border-4 border-white dark:border-gray-800 shadow-lg"></div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">{user.name}</h2>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-primary-100 to-cyan-100 dark:from-primary-900/30 dark:to-cyan-900/30 rounded-full">
              <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">{user.role}</span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-3">{user.organization}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-4 p-5 bg-gradient-to-br from-gray-50 to-white dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-md transition-all duration-200">
            <div className="p-3 rounded-xl bg-primary-100 dark:bg-primary-900/30">
              <Mail className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Email</p>
              <p className="text-gray-900 dark:text-gray-100 font-medium">{user.email}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-gradient-to-br from-gray-50 to-white dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-md transition-all duration-200">
            <div className="p-3 rounded-xl bg-cyan-100 dark:bg-cyan-900/30">
              <Building className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Organization</p>
              <p className="text-gray-900 dark:text-gray-100 font-medium">{user.organization}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-gradient-to-br from-gray-50 to-white dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-md transition-all duration-200 md:col-span-2">
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30">
              <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Member Since</p>
              <p className="text-gray-900 dark:text-gray-100 font-medium">
                {new Date(user.joinDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card animate-slide-up">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          Account Actions
        </h2>
        <div className="space-y-3">
          <button className="w-full text-left px-5 py-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 hover:from-gray-100 hover:to-gray-200 dark:hover:from-gray-600 dark:hover:to-gray-500 rounded-xl transition-all duration-200 hover:shadow-md font-medium text-gray-900 dark:text-gray-100">
            Change Password
          </button>
          <button className="w-full text-left px-5 py-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 hover:from-gray-100 hover:to-gray-200 dark:hover:from-gray-600 dark:hover:to-gray-500 rounded-xl transition-all duration-200 hover:shadow-md font-medium text-gray-900 dark:text-gray-100">
            Update Email
          </button>
          <button className="w-full text-left px-5 py-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 hover:from-red-100 hover:to-red-200 dark:hover:from-red-900/30 dark:hover:to-red-800/30 text-red-700 dark:text-red-400 rounded-xl transition-all duration-200 hover:shadow-md font-medium">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}

export default Profile

