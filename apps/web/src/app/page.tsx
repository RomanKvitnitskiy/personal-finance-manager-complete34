import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            Personal Finance Manager 💰
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Take control of your finances with smart budgeting and tracking
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register" className="btn btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
            <Link href="/login" className="btn btn-secondary text-lg px-8 py-3">
              Sign In
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="card text-center">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2">Track Expenses</h3>
            <p className="text-gray-600">
              Monitor your spending across categories with detailed insights
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-semibold mb-2">Budget Planning</h3>
            <p className="text-gray-600">
              Set budgets and get alerts when you're close to limits
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">👨‍👩‍👧‍👦</div>
            <h3 className="text-xl font-semibold mb-2">Family Budgeting</h3>
            <p className="text-gray-600">
              Collaborate with family members on shared finances
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">🌍</div>
            <h3 className="text-xl font-semibold mb-2">Multi-Currency</h3>
            <p className="text-gray-600">
              Support for 20+ currencies with real-time conversion
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">📈</div>
            <h3 className="text-xl font-semibold mb-2">Reports & Analytics</h3>
            <p className="text-gray-600">
              Visualize your financial trends with interactive charts
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">AI Insights</h3>
            <p className="text-gray-600">
              Get personalized recommendations to optimize spending
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-4">Why Choose Us?</h2>
          <div className="max-w-3xl mx-auto text-gray-600 space-y-4">
            <p>✅ Self-hosted - Your data stays with you</p>
            <p>✅ Open source - Transparent and customizable</p>
            <p>✅ Secure - Bank-level encryption</p>
            <p>✅ Free - No hidden costs or subscriptions</p>
          </div>
        </div>
      </div>
    </div>
  );
}
