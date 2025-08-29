# Overview

This is a full-stack personalized cakes application built with React, Express, and TypeScript. The application provides three main modules: a Customer Portal for browsing and customizing cakes with live preview, an Admin Panel for managing SKU configurations and personalization options, and an Operations Panel for order management. The system enables customers to personalize cakes with text, colors, flavors, and toppings while providing real-time visual feedback through a canvas-based cake renderer.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight React Router alternative)
- **TanStack Query** for server state management and caching
- **Shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for styling with Material Design 3 inspired color palette
- **Canvas API** for real-time cake visualization and layer management

## Backend Architecture
- **Express.js** server with TypeScript
- **In-memory storage** using Map data structures (MemStorage class)
- **Zod** for runtime type validation and schema definition
- **RESTful API** design with proper error handling and logging middleware
- **Drizzle ORM** configured for PostgreSQL (schema defined but using memory storage)

## Data Storage Solutions
- **Current**: In-memory storage with Map-based collections for development
- **Configured**: PostgreSQL with Drizzle ORM ready for production deployment
- **Database Tables**: sku_configs, carts, and orders with JSON fields for complex data
- **Neon Database** integration configured via environment variables

## Core Features and Business Logic
- **SKU Configuration Management**: Admin can define cake types, pricing, and available personalization options
- **Real-time Cake Customization**: Canvas-based rendering system with layered overlays for text, colors, flavors, and toppings
- **Order Processing**: Cart management and order lifecycle with status tracking
- **Personalization Engine**: Flexible options system supporting text overlays, color schemes, flavors, and decorative elements

## Component Architecture
- **Modular UI Components**: Reusable components for forms, previews, and management interfaces
- **Canvas Renderer**: Sophisticated rendering system for cake visualization with layer management
- **Form Management**: React Hook Form with Zod validation for type-safe forms
- **PDF Generation**: Client-side PDF generation for order documentation

## External Dependencies

- **@neondatabase/serverless**: PostgreSQL database hosting and connection
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect
- **Radix UI**: Accessible component primitives for the design system
- **Lucide React**: Icon library for consistent iconography
- **TanStack Query**: Server state management and caching layer
- **React Hook Form**: Form state management with validation
- **Canvas API**: Native browser API for cake rendering and visual customization
- **Zod**: Runtime type validation and schema definition