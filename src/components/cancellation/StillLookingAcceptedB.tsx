'use client';

import React from 'react';
import Button from '../ui/Button';

interface Props {
	onFinish: () => void;
}

export default function StillLookingAcceptedB({ onFinish }: Props) {
	return (
		<div className="flex flex-col lg:flex-row">
			{/* Left Section */}
			<div className="flex-1 p-6 lg:p-8 flex flex-col justify-center space-y-6">
				<h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
					Awesome — we’ve pulled together a few roles that seem like a great fit for you.
				</h2>
				<p className="text-gray-600">Take a look and see what sparks your interest.</p>
				{/* Placeholder for a job card mock */}
				<div className="border rounded-lg p-4 bg-white shadow-sm">
					<div className="flex items-center justify-between">
						<div>
							<p className="font-semibold text-gray-900">Automation Controls Engineer</p>
							<p className="text-sm text-gray-500">Rexford LLC · Memphis, Tennessee</p>
						</div>
						<span className="text-sm text-gray-700">$76,000/yr – $120,000/yr</span>
					</div>
					<p className="mt-3 text-sm text-gray-600">
						We searched the market to find roles, companies, and stacks that match your experience, specializing in 
						PLC programming and SCADA. We'll continue to surface more opportunities as you ramp up your search.
					</p>
					<div className="mt-3 flex items-center space-x-2">
						<Button variant="primary" className="px-3 py-2">Save job</Button>
						<Button variant="secondary" className="px-3 py-2">Apply</Button>
					</div>
				</div>
				<Button variant="secondary" className="w-full mt-4" onClick={onFinish}>
					Land your dream role
				</Button>
			</div>

			{/* Right Section - Image */}
			<div className="flex-1 lg:flex-shrink-0">
				<div className="h-64 lg:h-full bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 rounded-r-lg overflow-hidden">
					<img src="/empire-state-compressed.jpg" alt="Empire State Building" className="w-full h-full object-cover" />
				</div>
			</div>
		</div>
	);
}
