import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, Users, CreditCard, IndianRupee, TrendingUp, PieChart, 
  AlertCircle, Calendar, Target, UserCheck, Briefcase, BarChart3,
  Clock, TrendingDown, Shield, Building2, Percent, BookOpen
} from 'lucide-react';
import { differenceInDays, startOfDay } from 'date-fns';

export default function Reports() {
  const { getStats, loans, borrowers, collections, staff, loanTypes } = useData();
  const stats = getStats();
  const navigate = useNavigate();
  const [pressedCard, setPressedCard] = useState<string | null>(null);

  // Calculate comprehensive metrics for microfinance operations
  const metrics = useMemo(() => {
    const today = startOfDay(new Date());
    
    // Portfolio Health Metrics
    const activeLoans = loans.filter(l => l.status === 'active');
    const totalPortfolio = activeLoans.reduce((sum, l) => sum + l.remainingBalance, 0);
    const totalDisbursed = loans.reduce((sum, l) => sum + l.principalAmount, 0);
    
    // Overdue Analysis (PAR - Portfolio at Risk)
    const overdueLoans = activeLoans.filter(l => {
      // Check if loan has overdue installments
      const loanCollections = collections.filter(c => c.loanId === l.id);
      const totalPaid = loanCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
      const installmentsPaid = Math.floor(totalPaid / l.emiAmount);
      const daysSinceStart = differenceInDays(today, new Date(l.startDate));
      let expectedInstallments = 0;
      
      if (l.repaymentFrequency === 'daily') {
        expectedInstallments = daysSinceStart + 1;
      } else if (l.repaymentFrequency === 'weekly') {
        expectedInstallments = Math.floor(daysSinceStart / 7) + 1;
      } else {
        expectedInstallments = Math.floor(daysSinceStart / 30) + 1;
      }
      
      return installmentsPaid < Math.min(expectedInstallments, l.tenure);
    });
    
    const par30 = overdueLoans.filter(l => {
      const daysSinceStart = differenceInDays(today, new Date(l.startDate));
      return daysSinceStart >= 30;
    });
    
    const parAmount = overdueLoans.reduce((sum, l) => sum + l.remainingBalance, 0);
    const parRate = totalPortfolio > 0 ? (parAmount / totalPortfolio) * 100 : 0;
    
    // Collection Efficiency
    const thisMonthCollections = collections.filter(c => {
      const collDate = new Date(c.collectionDate);
      return collDate.getMonth() === today.getMonth() && 
             collDate.getFullYear() === today.getFullYear();
    });
    const thisMonthAmount = thisMonthCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
    
    // Agent Performance
    const agentsWithCollections = new Set(collections.filter(c => c.agentId).map(c => c.agentId));
    const totalAgents = staff.filter(s => s.role === 'agent').length;
    const activeAgents = agentsWithCollections.size;
    
    // Disbursement Trends
    const thisMonthDisbursements = loans.filter(l => {
      const disbDate = new Date(l.disbursementDate);
      return disbDate.getMonth() === today.getMonth() && 
             disbDate.getFullYear() === today.getFullYear();
    });
    const thisMonthDisbursedAmount = thisMonthDisbursements.reduce((sum, l) => sum + l.principalAmount, 0);
    
    // NPAs and Write-offs
    const npaLoans = loans.filter(l => l.status === 'unrecoverable' || l.status === 'defaulted');
    const npaAmount = npaLoans.reduce((sum, l) => sum + l.remainingBalance, 0);
    const npaRate = totalDisbursed > 0 ? (npaAmount / totalDisbursed) * 100 : 0;
    
    // Average metrics
    const avgLoanSize = loans.length > 0 ? totalDisbursed / loans.length : 0;
    const avgCollectionSize = collections.length > 0 ? stats.totalCollected / collections.length : 0;
    
    // Borrower metrics
    const activeBorrowers = new Set(activeLoans.map(l => l.borrowerId)).size;
    const repeatBorrowers = borrowers.filter(b => 
      loans.filter(l => l.borrowerId === b.id).length > 1
    ).length;
    
    return {
      // Portfolio
      totalPortfolio,
      activeLoans: activeLoans.length,
      avgLoanSize,
      
      // Risk & Health
      overdueLoans: overdueLoans.length,
      par30Count: par30.length,
      parAmount,
      parRate,
      npaLoans: npaLoans.length,
      npaAmount,
      npaRate,
      
      // Collections
      thisMonthCollections: thisMonthCollections.length,
      thisMonthAmount,
      avgCollectionSize,
      
      // Operations
      activeAgents,
      totalAgents,
      thisMonthDisbursements: thisMonthDisbursements.length,
      thisMonthDisbursedAmount,
      
      // Borrowers
      activeBorrowers,
      repeatBorrowers,
      repeatRate: borrowers.length > 0 ? (repeatBorrowers / borrowers.length) * 100 : 0
    };
  }, [loans, collections, borrowers, staff, stats]);

  const reportCategories = [
    {
      category: 'Portfolio Health',
      description: 'Monitor loan portfolio quality and risk indicators',
      reports: [
        {
          id: 'portfolio-overview',
          title: 'Portfolio Overview',
          desc: `${metrics.activeLoans} active loans`,
          icon: Briefcase,
          value: `₹${(metrics.totalPortfolio / 100000).toFixed(1)}L`,
          badge: 'Outstanding',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50'
        },
        {
          id: 'portfolio-at-risk',
          title: 'Portfolio at Risk (PAR)',
          desc: `${metrics.overdueLoans} overdue loans`,
          icon: AlertCircle,
          value: `${metrics.parRate.toFixed(1)}%`,
          badge: metrics.parRate > 5 ? 'High Risk' : 'Healthy',
          color: metrics.parRate > 5 ? 'text-red-600' : 'text-green-600',
          bgColor: metrics.parRate > 5 ? 'bg-red-50' : 'bg-green-50'
        },
        {
          id: 'npa-analysis',
          title: 'NPAs & Write-offs',
          desc: `${metrics.npaLoans} non-performing loans`,
          icon: TrendingDown,
          value: `${metrics.npaRate.toFixed(1)}%`,
          badge: 'NPA Rate',
          color: 'text-orange-600',
          bgColor: 'bg-orange-50'
        },
        {
          id: 'loan-aging',
          title: 'Loan Aging Analysis',
          desc: 'Breakdown by days overdue',
          icon: Clock,
          value: `${metrics.par30Count}`,
          badge: '30+ Days',
          color: 'text-purple-600',
          bgColor: 'bg-purple-50'
        }
      ]
    },
    {
      category: 'Collections & Recovery',
      description: 'Track collection efficiency and recovery performance',
      reports: [
        {
          id: 'collection-summary',
          title: 'Collection Summary',
          desc: `${metrics.thisMonthCollections} collections this month`,
          icon: IndianRupee,
          value: `₹${(metrics.thisMonthAmount / 100000).toFixed(1)}L`,
          badge: 'This Month',
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        },
        {
          id: 'collection-efficiency',
          title: 'Collection Efficiency',
          desc: 'Due vs collected analysis',
          icon: Target,
          value: `${stats.collectionRate.toFixed(1)}%`,
          badge: 'Efficiency',
          color: 'text-teal-600',
          bgColor: 'bg-teal-50'
        },
        {
          id: 'agent-performance',
          title: 'Agent Performance',
          desc: `${metrics.activeAgents} of ${metrics.totalAgents} agents active`,
          icon: UserCheck,
          value: `${metrics.totalAgents}`,
          badge: 'Agents',
          color: 'text-indigo-600',
          bgColor: 'bg-indigo-50'
        },
        {
          id: 'overdue-tracking',
          title: 'Overdue Tracking',
          desc: 'Pending installments by due date',
          icon: Calendar,
          value: `${stats.pendingInstallments}`,
          badge: 'Pending EMIs',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50'
        }
      ]
    },
    {
      category: 'Business Analytics',
      description: 'Insights on disbursements, growth, and trends',
      reports: [
        {
          id: 'disbursement-report',
          title: 'Disbursement Report',
          desc: `${metrics.thisMonthDisbursements} loans this month`,
          icon: CreditCard,
          value: `₹${(metrics.thisMonthDisbursedAmount / 100000).toFixed(1)}L`,
          badge: 'Disbursed',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50'
        },
        {
          id: 'loan-product-mix',
          title: 'Loan Product Mix',
          desc: `${loanTypes.length} loan products`,
          icon: PieChart,
          value: `${loanTypes.length}`,
          badge: 'Products',
          color: 'text-purple-600',
          bgColor: 'bg-purple-50'
        },
        {
          id: 'borrower-analytics',
          title: 'Borrower Analytics',
          desc: `${metrics.activeBorrowers} active, ${metrics.repeatBorrowers} repeat`,
          icon: Users,
          value: `${borrowers.length}`,
          badge: 'Total',
          color: 'text-pink-600',
          bgColor: 'bg-pink-50'
        },
        {
          id: 'average-metrics',
          title: 'Average Metrics',
          desc: 'Loan & collection ticket sizes',
          icon: BarChart3,
          value: `₹${(metrics.avgLoanSize / 1000).toFixed(0)}K`,
          badge: 'Avg Loan',
          color: 'text-cyan-600',
          bgColor: 'bg-cyan-50'
        }
      ]
    },
    {
      category: 'Financial Reports',
      description: 'Income, interest, and financial performance',
      reports: [
        {
          id: 'interest-income',
          title: 'Interest Income',
          desc: 'Earned vs expected interest',
          icon: Percent,
          value: `₹${((stats.totalCollected - stats.totalDisbursed) / 100000).toFixed(1)}L`,
          badge: 'Earned',
          color: 'text-emerald-600',
          bgColor: 'bg-emerald-50'
        },
        {
          id: 'outstanding-vs-collected',
          title: 'Outstanding vs Collected',
          desc: 'Principal recovery tracking',
          icon: TrendingUp,
          value: `${((stats.totalCollected / stats.totalDisbursed) * 100).toFixed(1)}%`,
          badge: 'Recovery',
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        },
        {
          id: 'income-statement',
          title: 'Income Statement',
          desc: 'Revenue and profitability',
          icon: FileText,
          value: `₹${(stats.totalCollected / 100000).toFixed(1)}L`,
          badge: 'Revenue',
          color: 'text-violet-600',
          bgColor: 'bg-violet-50'
        },
        {
          id: 'loan-book-growth',
          title: 'Loan Book Growth',
          desc: 'Month-over-month trends',
          icon: TrendingUp,
          value: `₹${(stats.totalDisbursed / 100000).toFixed(1)}L`,
          badge: 'Total Disbursed',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50'
        }
      ]
    },
    {
      category: 'Compliance & Audit',
      description: 'Regulatory compliance and audit trails',
      reports: [
        {
          id: 'borrower-summary',
          title: 'Borrower Master Report',
          desc: 'Complete borrower directory',
          icon: Users,
          value: `${borrowers.length}`,
          badge: 'Borrowers',
          color: 'text-slate-600',
          bgColor: 'bg-slate-50'
        },
        {
          id: 'loan-portfolio',
          title: 'Loan Portfolio Report',
          desc: 'All loans with status',
          icon: BookOpen,
          value: `${loans.length}`,
          badge: 'Loans',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50'
        },
        {
          id: 'collection-report',
          title: 'Collection Register',
          desc: 'Detailed collection log',
          icon: Building2,
          value: `${collections.length}`,
          badge: 'Collections',
          color: 'text-zinc-600',
          bgColor: 'bg-zinc-50'
        },
        {
          id: 'audit-trail',
          title: 'Audit Trail',
          desc: 'Transaction history',
          icon: Shield,
          value: '✓',
          badge: 'Active',
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        }
      ]
    }
  ];

  const handleCardClick = (reportId: string) => {
    setPressedCard(reportId);
    setTimeout(() => {
      setPressedCard(null);
      navigate(`/reports/${reportId}`);
    }, 150);
  };

  return (
    <div className="p-6">
      <PageHeader 
        title="Reports & Analytics" 
        description="Comprehensive business intelligence for microfinance operations"
      />

      {/* Quick Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700 font-medium mb-1">Active Portfolio</p>
                <p className="text-2xl font-bold text-blue-900">₹{(metrics.totalPortfolio / 100000).toFixed(1)}L</p>
                <p className="text-xs text-blue-600 mt-1">{metrics.activeLoans} loans</p>
              </div>
              <Briefcase className="h-10 w-10 text-blue-600 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700 font-medium mb-1">Collection Rate</p>
                <p className="text-2xl font-bold text-green-900">{stats.collectionRate.toFixed(1)}%</p>
                <p className="text-xs text-green-600 mt-1">Overall efficiency</p>
              </div>
              <Target className="h-10 w-10 text-green-600 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-br ${metrics.parRate > 5 ? 'from-red-50 to-red-100 border-red-200' : 'from-emerald-50 to-emerald-100 border-emerald-200'}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium mb-1 ${metrics.parRate > 5 ? 'text-red-700' : 'text-emerald-700'}`}>PAR Rate</p>
                <p className={`text-2xl font-bold ${metrics.parRate > 5 ? 'text-red-900' : 'text-emerald-900'}`}>{metrics.parRate.toFixed(1)}%</p>
                <p className={`text-xs mt-1 ${metrics.parRate > 5 ? 'text-red-600' : 'text-emerald-600'}`}>{metrics.overdueLoans} overdue</p>
              </div>
              {metrics.parRate > 5 ? (
                <AlertCircle className="h-10 w-10 text-red-600 opacity-80" />
              ) : (
                <Shield className="h-10 w-10 text-emerald-600 opacity-80" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-700 font-medium mb-1">This Month</p>
                <p className="text-2xl font-bold text-purple-900">₹{(metrics.thisMonthAmount / 100000).toFixed(1)}L</p>
                <p className="text-xs text-purple-600 mt-1">{metrics.thisMonthCollections} collections</p>
              </div>
              <IndianRupee className="h-10 w-10 text-purple-600 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Categories */}
      {reportCategories.map((category, catIdx) => (
        <div key={catIdx} className="mb-8">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-foreground">{category.category}</h3>
            <p className="text-sm text-muted-foreground">{category.description}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {category.reports.map((report) => {
              const Icon = report.icon;
              return (
                <Card
                  key={report.id}
                  className={`hover:shadow-lg cursor-pointer transition-all duration-200 hover:-translate-y-1 ${
                    pressedCard === report.id ? 'scale-95 shadow-sm' : 'scale-100'
                  }`}
                  onClick={() => handleCardClick(report.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className={`p-2 rounded-lg ${report.bgColor}`}>
                        <Icon className={`h-5 w-5 ${report.color}`} />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {report.badge}
                      </Badge>
                    </div>
                    <CardTitle className="text-sm font-medium">{report.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className={`text-2xl font-bold mb-2 ${report.color}`}>{report.value}</p>
                    <p className="text-xs text-muted-foreground">{report.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      {/* Help Text */}
      <Card className="mt-8 bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium mb-1">About These Reports</p>
              <p className="text-xs text-muted-foreground">
                Click on any report card to view detailed analytics. Reports are categorized by function:
                Portfolio Health for risk monitoring, Collections for recovery tracking, Business Analytics for growth insights,
                Financial Reports for income analysis, and Compliance for regulatory requirements.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
