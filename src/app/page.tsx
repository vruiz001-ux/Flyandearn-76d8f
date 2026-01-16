import Link from 'next/link'
import { Plane, ShoppingBag, ArrowRight, Shield, Users, Globe } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Plane className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold">
                <span className="text-gray-900 dark:text-white">Fly</span>
                <span className="text-primary-600">&</span>
                <span className="text-teal-500">Earn</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/auth/login" className="btn btn-outline">
                Log In
              </Link>
              <Link href="/auth/register" className="btn btn-primary">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Connect. Travel. Earn.
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-12 max-w-3xl mx-auto">
              Join the community connecting international travellers with buyers.
              Earn money while travelling or get products delivered from anywhere in the world.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link
                href="/auth/register?role=TRAVELLER"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-primary-600 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-colors"
              >
                <Plane className="h-6 w-6" />
                I&apos;m a Traveller
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/auth/register?role=BUYER"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-primary-500 text-white rounded-xl font-semibold text-lg hover:bg-primary-400 transition-colors border-2 border-primary-400"
              >
                <ShoppingBag className="h-6 w-6" />
                I&apos;m a Buyer
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900 dark:text-white">
            How It Works
          </h2>
          <div className="grid md:grid-cols-2 gap-16">
            {/* For Travellers */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 mb-6">
                <Plane className="h-8 w-8 text-primary-600" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">For Travellers</h3>
              </div>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center font-bold text-primary-600">1</div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Post Your Trip</h4>
                    <p className="text-gray-600 dark:text-gray-400">Share your travel details including dates, destination, and available capacity.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center font-bold text-primary-600">2</div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Receive Requests</h4>
                    <p className="text-gray-600 dark:text-gray-400">Buyers will send you requests for products they want delivered.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center font-bold text-primary-600">3</div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Earn Money</h4>
                    <p className="text-gray-600 dark:text-gray-400">Accept requests, deliver products, and earn extra income while travelling.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* For Buyers */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 mb-6">
                <ShoppingBag className="h-8 w-8 text-teal-500" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">For Buyers</h3>
              </div>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-teal-100 dark:bg-teal-900 rounded-full flex items-center justify-center font-bold text-teal-600">1</div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Create a Request</h4>
                    <p className="text-gray-600 dark:text-gray-400">Describe the product you want, where it&apos;s from, and your budget.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-teal-100 dark:bg-teal-900 rounded-full flex items-center justify-center font-bold text-teal-600">2</div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Find a Traveller</h4>
                    <p className="text-gray-600 dark:text-gray-400">Browse available trips or wait for travellers to respond to your request.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-teal-100 dark:bg-teal-900 rounded-full flex items-center justify-center font-bold text-teal-600">3</div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Get Your Product</h4>
                    <p className="text-gray-600 dark:text-gray-400">Coordinate with the traveller and receive your product upon delivery.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900 dark:text-white">
            Why Choose FlyAndEarn?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card p-8 text-center">
              <Shield className="h-12 w-12 text-primary-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Secure Platform</h3>
              <p className="text-gray-600 dark:text-gray-400">
                In-app messaging keeps all communication safe and traceable.
              </p>
            </div>
            <div className="card p-8 text-center">
              <Users className="h-12 w-12 text-primary-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Verified Users</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Every user creates an account with verified contact information.
              </p>
            </div>
            <div className="card p-8 text-center">
              <Globe className="h-12 w-12 text-primary-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Global Network</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Connect with travellers going to destinations worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of users already connecting on FlyAndEarn.
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-600 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-colors"
          >
            Create Your Account
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Plane className="h-6 w-6 text-primary-500" />
              <span className="text-xl font-bold text-white">
                Fly<span className="text-primary-500">&</span><span className="text-teal-500">Earn</span>
              </span>
            </div>
            <p className="text-sm">
              &copy; {new Date().getFullYear()} FlyAndEarn. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
