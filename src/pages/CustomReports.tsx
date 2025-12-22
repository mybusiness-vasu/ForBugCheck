import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Users, ArrowRight } from 'lucide-react';

const CustomReports = () => {
  const navigate = useNavigate();

  const reportCategories = [
    {
      id: 'borrower-reports',
      title: 'Borrower Reports',
      description: 'Generate custom reports on borrower data, demographics, and portfolio analysis',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Custom Reports"
        description="Create and manage custom reports tailored to your needs"
      />

      <div className="flex justify-end">
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Custom Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportCategories.map((category) => {
          const Icon = category.icon;
          return (
            <Card
              key={category.id}
              className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-primary/50"
              onClick={() => navigate(`/custom-reports/${category.id}`)}
            >
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center mb-3`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="flex items-center justify-between">
                  {category.title}
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </CardTitle>
                <CardDescription>{category.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CustomReports;
