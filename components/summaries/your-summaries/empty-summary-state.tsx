import { FileText } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { Button } from '../../ui/button'

const EmptySummaryState = () => {
    return (
        <div className='text-center py-12'>
            <div className='flex flex-col justify-center items-center gap-4'>
                <FileText className='w-16 h-16 text-gray-400' />
                <h3 className='text-xl font-semibold text-gray-600 '>No Summaries Yet</h3>
                <p className='text-gray-500  max-w-md'>Upload your first PDF to get started with AI-Powered summaries.</p>
                <Link href="/upload">
                    <Button variant={'link'} className='mt-4 text-white bg-linear-to-r to-rose-700 hover:from-rose-700 hover:to-rose-800  hover:no-underline'>
                        Create Your First Summary
                    </Button>
                </Link>
            </div>
        </div>
    )
}

export default EmptySummaryState