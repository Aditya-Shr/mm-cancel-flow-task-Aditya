'use client';

import React from 'react';
import Button from '../ui/Button';

interface StillLookingOfferStepProps {
	onAcceptOffer: () => void;
	onRejectOffer: () => void;
	originalPrice?: number; // Price in cents
	discountedPrice?: number; // Price in cents
}

export default function StillLookingOfferStep({ 
	onAcceptOffer, 
	onRejectOffer, 
	originalPrice = 2500, // Default $25.00
	discountedPrice = 1500 // Default $15.00 (Variant B: $10 off)
}: StillLookingOfferStepProps) {
	const formatPrice = (priceInCents: number) => {
		return `$${(priceInCents / 100).toFixed(2)}`;
	};

	return (
		<div className="flex flex-col lg:flex-row">
			{/* Left Section - Offer Content */}
			<div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
				<div className="space-y-8">
					{/* Headings */}
					<div className="space-y-3">
						<h2 className="text-2xl lg:text-3xl font-bold leading-snug text-gray-900">
							We built this to help you land the job, this makes it a little easier.
						</h2>
						<p className="text-gray-600">We've been there and we're here to help you.</p>
					</div>

					{/* Offer Card */}
					<div className="rounded-xl border-2 border-purple-300 bg-purple-50 p-4">
						<p className="text-gray-900 font-semibold text-center">
							Here's a special offer until you find a job.
						</p>
						<div className="mt-2 flex items-center justify-center space-x-2">
							<span className="text-[#7b40fc] font-bold text-lg">{formatPrice(discountedPrice)}</span>
							<span className="text-gray-500">/month</span>
							<span className="text-gray-400 line-through ml-2">{formatPrice(originalPrice)}/month</span>
						</div>
						<div className="mt-4">
							<Button onClick={onAcceptOffer} variant="secondary" className="w-full">
								Get {formatPrice(originalPrice - discountedPrice)} off
							</Button>
							<p className="mt-2 text-xs text-center text-gray-500">
								You won't be charged until your next billing date.
							</p>
						</div>
					</div>

					{/* Reject Offer */}
					<div className="pt-4">
						<Button onClick={onRejectOffer} variant="primary" className="w-full">
							No thanks
						</Button>
					</div>
				</div>
			</div>

			{/* Right Section - Empire State Building Image */}
			<div className="flex-1 lg:flex-shrink-0">
				<div className="h-64 lg:h-full bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 rounded-r-lg overflow-hidden">
					<img
						src="/empire-state-compressed.jpg"
						alt="Empire State Building"
						className="w-full h-full object-cover"
					/>
				</div>
			</div>
		</div>
	);
}
