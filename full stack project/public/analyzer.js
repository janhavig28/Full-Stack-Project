// CODE ANALYZER LOGIC

const analyzeBtn = document.getElementById('analyze-btn');
const clearBtn = document.getElementById('clear-btn');
const codeEditor = document.getElementById('code-editor');
const languageSelect = document.getElementById('language-select');

if (analyzeBtn) {
  analyzeBtn.addEventListener('click', analyzeCode);
}

if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    codeEditor.value = '';
    document.getElementById('results-content').style.display = 'block';
    document.getElementById('analysis-results').style.display = 'none';
  });
}

function analyzeCode() {
  const code = codeEditor.value.trim();
  const language = languageSelect.value;

  if (!code) {
    alert('Please paste some code to analyze!');
    return;
  }

  // Show loading state
  const analyzeText = document.getElementById('analyze-text');
  const analyzeLoader = document.getElementById('analyze-loader');
  analyzeText.style.display = 'none';
  analyzeLoader.style.display = 'inline-block';
  analyzeBtn.disabled = true;

  // Simulate analysis delay
  setTimeout(() => {
    const results = performAnalysis(code, language);
    displayResults(results);

    // Hide loading state
    analyzeText.style.display = 'inline';
    analyzeLoader.style.display = 'none';
    analyzeBtn.disabled = false;
  }, 1500);
}

function performAnalysis(code, language) {
  const lines = code.split('\n');
  const totalLines = lines.length;
  const nonEmptyLines = lines.filter(line => line.trim() !== '').length;
  
  // Count comments
  let commentLines = 0;
  if (language === 'javascript' || language === 'java' || language === 'cpp' || language === 'csharp') {
    commentLines = lines.filter(line => line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')).length;
  } else if (language === 'python' || language === 'ruby') {
    commentLines = lines.filter(line => line.trim().startsWith('#')).length;
  } else if (language === 'php') {
    commentLines = lines.filter(line => line.trim().startsWith('//') || line.trim().startsWith('#') || line.trim().startsWith('/*')).length;
  }

  const commentRatio = totalLines > 0 ? Math.round((commentLines / totalLines) * 100) : 0;

  // Count functions
  let functionCount = 0;
  const functionPatterns = {
    javascript: /function\s+\w+|=>\s*{|const\s+\w+\s*=\s*function/g,
    python: /def\s+\w+/g,
    java: /(public|private|protected)?\s*(static)?\s*\w+\s+\w+\s*\(/g,
    cpp: /\w+\s+\w+\s*\([^)]*\)\s*{/g,
    csharp: /(public|private|protected)?\s*(static)?\s*\w+\s+\w+\s*\(/g,
    php: /function\s+\w+/g,
    ruby: /def\s+\w+/g,
    go: /func\s+\w+/g,
    swift: /func\s+\w+/g,
    kotlin: /fun\s+\w+/g
  };

  const pattern = functionPatterns[language];
  if (pattern) {
    const matches = code.match(pattern);
    functionCount = matches ? matches.length : 0;
  }

  // Calculate complexity (simplified cyclomatic complexity)
  const complexityKeywords = ['if', 'else', 'for', 'while', 'case', 'catch', '&&', '||', '?'];
  let complexity = 1; // Base complexity
  complexityKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g');
    const matches = code.match(regex);
    if (matches) complexity += matches.length;
  });

  // Detect issues
  const issues = detectIssues(code, language);

  // Calculate risk level
  const riskLevel = calculateRiskLevel(complexity, nonEmptyLines, issues.length, commentRatio);

  // Calculate quality score
  const qualityScore = calculateQualityScore(complexity, nonEmptyLines, issues.length, commentRatio, functionCount);

  return {
    loc: nonEmptyLines,
    totalLines,
    functions: functionCount,
    complexity,
    commentRatio,
    issues,
    riskLevel,
    qualityScore
  };
}

function detectIssues(code, language) {
  const issues = [];

  // Check for long functions (more than 50 lines)
  const functionBlocks = code.split(/function|def|func/);
  functionBlocks.forEach((block, index) => {
    if (index > 0) {
      const blockLines = block.split('\n').length;
      if (blockLines > 50) {
        issues.push({
          severity: 'medium',
          type: 'Code Quality',
          message: `Long function detected (${blockLines} lines). Consider breaking it into smaller functions.`
        });
      }
    }
  });

  // Check for potential security issues
  const securityPatterns = {
    'SQL Injection Risk': /SELECT.*FROM.*WHERE|INSERT INTO|UPDATE.*SET|DELETE FROM/gi,
    'Hardcoded Password': /password\s*=\s*["'][^"']+["']/gi,
    'eval() usage': /eval\s*\(/gi,
    'Unsafe innerHTML': /innerHTML\s*=/gi,
    'HTTP instead of HTTPS': /http:\/\//gi
  };

  Object.keys(securityPatterns).forEach(key => {
    const matches = code.match(securityPatterns[key]);
    if (matches) {
      issues.push({
        severity: 'high',
        type: 'Security',
        message: `${key} detected. Review for security vulnerabilities.`,
        count: matches.length
      });
    }
  });

  // Check for code smells
  if (code.match(/console\.log/g)?.length > 5) {
    issues.push({
      severity: 'low',
      type: 'Code Quality',
      message: 'Multiple console.log statements found. Consider using a proper logging framework.'
    });
  }

  // Check for deeply nested code
  const maxIndentation = Math.max(...code.split('\n').map(line => {
    const match = line.match(/^\s*/);
    return match ? match[0].length : 0;
  }));

  if (maxIndentation > 24) {
    issues.push({
      severity: 'medium',
      type: 'Code Quality',
      message: 'Deep nesting detected. Consider refactoring to reduce complexity.'
    });
  }

  // Check for TODO comments
  if (code.match(/TODO|FIXME|HACK/gi)) {
    issues.push({
      severity: 'low',
      type: 'Maintenance',
      message: 'TODO/FIXME comments found. Consider addressing these items.'
    });
  }

  // Check for magic numbers
  const magicNumbers = code.match(/\b\d{2,}\b/g);
  if (magicNumbers && magicNumbers.length > 5) {
    issues.push({
      severity: 'low',
      type: 'Code Quality',
      message: 'Magic numbers detected. Consider using named constants.'
    });
  }

  return issues;
}

function calculateRiskLevel(complexity, lines, issueCount, commentRatio) {
  let riskScore = 0;

  // Complexity scoring
  if (complexity > 50) riskScore += 3;
  else if (complexity > 30) riskScore += 2;
  else if (complexity > 15) riskScore += 1;

  // Lines of code scoring
  if (lines > 500) riskScore += 2;
  else if (lines > 200) riskScore += 1;

  // Issues scoring
  if (issueCount > 10) riskScore += 3;
  else if (issueCount > 5) riskScore += 2;
  else if (issueCount > 2) riskScore += 1;

  // Comment ratio scoring (low comments = higher risk)
  if (commentRatio < 5) riskScore += 2;
  else if (commentRatio < 10) riskScore += 1;

  // Determine risk level
  if (riskScore >= 7) return 'high';
  if (riskScore >= 4) return 'medium';
  return 'low';
}

function calculateQualityScore(complexity, lines, issueCount, commentRatio, functionCount) {
  let score = 100;

  // Deduct for high complexity
  if (complexity > 50) score -= 20;
  else if (complexity > 30) score -= 15;
  else if (complexity > 15) score -= 10;

  // Deduct for issues
  score -= issueCount * 3;

  // Deduct for low comment ratio
  if (commentRatio < 5) score -= 15;
  else if (commentRatio < 10) score -= 10;

  // Deduct for very long files
  if (lines > 500) score -= 10;
  else if (lines > 300) score -= 5;

  // Bonus for good practices
  if (commentRatio > 15 && commentRatio < 40) score += 5;
  if (functionCount > 0 && lines / functionCount < 30) score += 5;

  return Math.max(0, Math.min(100, score));
}

function displayResults(results) {
  // Hide empty state
  document.getElementById('results-content').style.display = 'none';
  document.getElementById('analysis-results').style.display = 'block';

  // Display risk level
  const riskBadge = document.getElementById('risk-level');
  const riskDesc = document.getElementById('risk-description');
  
  riskBadge.className = `risk-badge risk-${results.riskLevel}`;
  riskBadge.textContent = results.riskLevel.toUpperCase();

  const riskDescriptions = {
    low: 'Your code appears to be well-structured with minimal security concerns.',
    medium: 'Some issues detected that should be addressed to improve code quality and security.',
    high: 'Multiple critical issues found. Immediate attention recommended.'
  };
  riskDesc.textContent = riskDescriptions[results.riskLevel];

  // Display metrics
  document.getElementById('loc').textContent = results.loc;
  document.getElementById('functions').textContent = results.functions;
  document.getElementById('complexity').textContent = results.complexity;
  document.getElementById('comments').textContent = results.commentRatio + '%';

  // Display issues
  const issuesList = document.getElementById('issues-list');
  issuesList.innerHTML = '';

  if (results.issues.length === 0) {
    issuesList.innerHTML = '<div class="no-issues">✅ No major issues detected!</div>';
  } else {
    results.issues.forEach(issue => {
      const issueDiv = document.createElement('div');
      issueDiv.className = `issue-item issue-${issue.severity}`;
      issueDiv.innerHTML = `
        <div class="issue-header">
          <span class="issue-severity">${issue.severity.toUpperCase()}</span>
          <span class="issue-type">${issue.type}</span>
        </div>
        <div class="issue-message">${issue.message}</div>
      `;
      issuesList.appendChild(issueDiv);
    });
  }

  // Display quality score
  document.getElementById('quality-score').textContent = results.qualityScore;
  const scoreBar = document.getElementById('score-bar');
  scoreBar.style.width = results.qualityScore + '%';
  
  // Color the score bar based on quality
  if (results.qualityScore >= 80) {
    scoreBar.style.background = '#4caf50';
  } else if (results.qualityScore >= 60) {
    scoreBar.style.background = '#ff9800';
  } else {
    scoreBar.style.background = '#f44336';
  }

  // Scroll to results
  document.getElementById('analysis-results').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
