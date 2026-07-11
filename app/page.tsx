export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-600 to-blue-900 p-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-white mb-6">📚 E-Book Platform</h1>

        <p className="text-xl text-blue-100 mb-8">
          Secure e-book reader for students. Access 23+ books across 8 categories.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white bg-opacity-10 backdrop-blur p-6 rounded-lg border border-white border-opacity-20">
            <h2 className="text-2xl font-bold text-white mb-2">📖 23 Books</h2>
            <p className="text-blue-100">Tamil, English, Maths, Physics, Chemistry, Biology & Stories</p>
          </div>

          <div className="bg-white bg-opacity-10 backdrop-blur p-6 rounded-lg border border-white border-opacity-20">
            <h2 className="text-2xl font-bold text-white mb-2">👥 Active Readers</h2>
            <p className="text-blue-100">Join 8+ students already using our platform</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-500 bg-opacity-20 p-4 rounded-lg">
            <div className="text-3xl mb-2">🔐</div>
            <p className="text-white font-semibold">Secure</p>
            <p className="text-blue-100 text-sm">JWT authentication & encrypted data</p>
          </div>

          <div className="bg-blue-500 bg-opacity-20 p-4 rounded-lg">
            <div className="text-3xl mb-2">📱</div>
            <p className="text-white font-semibold">Mobile Ready</p>
            <p className="text-blue-100 text-sm">Native Android & iOS apps</p>
          </div>

          <div className="bg-blue-500 bg-opacity-20 p-4 rounded-lg">
            <div className="text-3xl mb-2">📊</div>
            <p className="text-white font-semibold">Analytics</p>
            <p className="text-blue-100 text-sm">Track reading progress & usage</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <button className="px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition">
            Login to Read
          </button>

          <a href="https://github.com/Priyan1974/ebook" target="_blank" rel="noopener noreferrer" className="px-8 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition border border-white">
            View on GitHub
          </a>
        </div>

        <div className="mt-12 pt-8 border-t border-white border-opacity-20">
          <p className="text-blue-100 text-sm mb-4">
            Backend API running on MongoDB Atlas | Mobile app built with Flutter
          </p>
          <p className="text-blue-200 text-xs">
            © 2026 E-Book Platform. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}
