'use client';

import React from 'react';
import Button from '../ui/Button';

interface Props {
	onFinish: () => void;
}

export default function StillLookingAcceptedA({ onFinish }: Props) {
	return (
		<div className="flex flex-col lg:flex-row">
			{/* Left Section */}
			<div className="flex-1 p-6 lg:p-8 flex flex-col justify-center space-y-6">
				<h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Great choice, mate!</h2>
				<div className="text-gray-700 leading-relaxed space-y-2">
					<p>
						You're still on the path to your dream role. <span className="text-[#7b40fc] font-semibold">Let's make it happen together!</span>
					</p>
					<p className="text-sm text-gray-500">
						You've got XX days left on your current plan. Starting from XX date, your monthly payment will be $15.00.
					</p>
					<p className="text-xs text-gray-400">You can cancel anytime before then.</p>
				</div>
				<Button variant="secondary" className="w-full" onClick={onFinish}>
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
