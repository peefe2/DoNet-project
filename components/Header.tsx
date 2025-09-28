// components/Header.tsx
import React from 'react';

const Header = () => {
  return (
    <header className="w-full bg-blue-500 text-white p-4">
      <h1 className="text-3xl font-bold">DoNet</h1>
      <nav className="mt-4">
        <ul className="flex space-x-4">
          <li><a href="/" className="hover:underline">Home</a></li>
          <li><a href="/about" className="hover:underline">About</a></li>
          <li><a href="/contact" className="hover:underline">Contact</a></li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
