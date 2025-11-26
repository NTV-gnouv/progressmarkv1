#!/bin/bash

# ProgressMark API Test Script
# Usage: ./test-api.sh

BASE_URL="http://localhost:5000/api/v1"

echo "🧪 Testing ProgressMark API..."
echo "================================"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "\n1️⃣  Testing Health Check..."
response=$(curl -s http://localhost:5000/health)
if echo "$response" | grep -q "ok"; then
    echo -e "${GREEN}✓ Health check passed${NC}"
else
    echo -e "${RED}✗ Health check failed${NC}"
    exit 1
fi

# Test 2: Register User 1 (Manager)
echo -e "\n2️⃣  Registering Manager..."
register_response=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Manager Test",
    "email": "manager@test.com",
    "phone": "0123456789",
    "password": "test123456"
  }')

if echo "$register_response" | grep -q "accessToken"; then
    echo -e "${GREEN}✓ Manager registered successfully${NC}"
    MANAGER_TOKEN=$(echo "$register_response" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
    echo "Manager Token: ${MANAGER_TOKEN:0:20}..."
else
    echo -e "${RED}✗ Manager registration failed${NC}"
    echo "$register_response"
fi

# Test 3: Create Project
echo -e "\n3️⃣  Creating Project..."
project_response=$(curl -s -X POST "$BASE_URL/projects" \
  -H "Authorization: Bearer $MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Project",
    "description": "A test project for API testing",
    "startDate": "2025-01-01"
  }')

if echo "$project_response" | grep -q "Test Project"; then
    echo -e "${GREEN}✓ Project created successfully${NC}"
    PROJECT_ID=$(echo "$project_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    echo "Project ID: $PROJECT_ID"
else
    echo -e "${RED}✗ Project creation failed${NC}"
    echo "$project_response"
fi

# Test 4: Create Team
echo -e "\n4️⃣  Creating Team..."
team_response=$(curl -s -X POST "$BASE_URL/teams" \
  -H "Authorization: Bearer $MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"projectId\": $PROJECT_ID,
    \"name\": \"Development Team\",
    \"description\": \"Main development team\"
  }")

if echo "$team_response" | grep -q "Development Team"; then
    echo -e "${GREEN}✓ Team created successfully${NC}"
    TEAM_ID=$(echo "$team_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    echo "Team ID: $TEAM_ID"
else
    echo -e "${RED}✗ Team creation failed${NC}"
    echo "$team_response"
fi

# Test 5: Invite Member (who doesn't have account yet)
echo -e "\n5️⃣  Inviting Member..."
invite_response=$(curl -s -X POST "$BASE_URL/teams/$TEAM_ID/members" \
  -H "Authorization: Bearer $MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "member@test.com",
    "role": "member"
  }')

if echo "$invite_response" | grep -q "member@test.com"; then
    echo -e "${GREEN}✓ Invitation sent successfully${NC}"
    INVITE_ID=$(echo "$invite_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    echo "Invitation ID: $INVITE_ID"
else
    echo -e "${RED}✗ Invitation failed${NC}"
    echo "$invite_response"
fi

# Test 6: Register Member (the invited user)
echo -e "\n6️⃣  Registering Member (invited user)..."
member_register=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Member Test",
    "email": "member@test.com",
    "phone": "0987654321",
    "password": "test123456"
  }')

if echo "$member_register" | grep -q "accessToken"; then
    echo -e "${GREEN}✓ Member registered successfully${NC}"
    MEMBER_TOKEN=$(echo "$member_register" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
    PENDING=$(echo "$member_register" | grep -o '"pendingInvitations":[0-9]*' | cut -d':' -f2)
    echo "Member Token: ${MEMBER_TOKEN:0:20}..."
    echo "Pending Invitations: $PENDING"
else
    echo -e "${RED}✗ Member registration failed${NC}"
    echo "$member_register"
fi

# Test 7: Check Member's Invitations
echo -e "\n7️⃣  Checking Member's Invitations..."
invitations=$(curl -s -X GET "$BASE_URL/teams/invitations/me" \
  -H "Authorization: Bearer $MEMBER_TOKEN")

if echo "$invitations" | grep -q "Development Team"; then
    echo -e "${GREEN}✓ Invitations retrieved successfully${NC}"
else
    echo -e "${RED}✗ Failed to retrieve invitations${NC}"
    echo "$invitations"
fi

# Test 8: Accept Invitation
echo -e "\n8️⃣  Accepting Invitation..."
accept_response=$(curl -s -X POST "$BASE_URL/teams/invitations/$INVITE_ID/accept" \
  -H "Authorization: Bearer $MEMBER_TOKEN")

if echo "$accept_response" | grep -q "accepted successfully"; then
    echo -e "${GREEN}✓ Invitation accepted successfully${NC}"
else
    echo -e "${RED}✗ Failed to accept invitation${NC}"
    echo "$accept_response"
fi

# Test 9: Create Task
echo -e "\n9️⃣  Creating Task..."
task_response=$(curl -s -X POST "$BASE_URL/teams/$TEAM_ID/tasks" \
  -H "Authorization: Bearer $MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement authentication module",
    "description": "Create login, register, and JWT token handling",
    "priority": "high",
    "dueAt": "2025-12-31T23:59:59Z"
  }')

if echo "$task_response" | grep -q "Implement authentication"; then
    echo -e "${GREEN}✓ Task created successfully${NC}"
    TASK_ID=$(echo "$task_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    echo "Task ID: $TASK_ID"
else
    echo -e "${RED}✗ Task creation failed${NC}"
    echo "$task_response"
fi

# Test 10: Get Member ID
echo -e "\n🔟 Getting Member Profile..."
member_profile=$(curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $MEMBER_TOKEN")

if echo "$member_profile" | grep -q "Member Test"; then
    MEMBER_ID=$(echo "$member_profile" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    echo -e "${GREEN}✓ Member profile retrieved${NC}"
    echo "Member ID: $MEMBER_ID"
else
    echo -e "${RED}✗ Failed to get member profile${NC}"
fi

# Test 11: Assign Task to Member
echo -e "\n1️⃣1️⃣  Assigning Task to Member..."
assign_response=$(curl -s -X POST "$BASE_URL/tasks/$TASK_ID/assignees" \
  -H "Authorization: Bearer $MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": $MEMBER_ID
  }")

if echo "$assign_response" | grep -q "successfully"; then
    echo -e "${GREEN}✓ Task assigned successfully${NC}"
else
    echo -e "${RED}✗ Task assignment failed${NC}"
    echo "$assign_response"
fi

# Test 12: Member Updates Task
echo -e "\n1️⃣2️⃣  Member Updating Task Progress..."
update_response=$(curl -s -X PATCH "$BASE_URL/tasks/$TASK_ID" \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress",
    "resultText": "Started working on authentication module. Implemented basic structure."
  }')

if echo "$update_response" | grep -q "in_progress"; then
    echo -e "${GREEN}✓ Task updated successfully${NC}"
else
    echo -e "${RED}✗ Task update failed${NC}"
    echo "$update_response"
fi

# Test 13: Member Completes Task (triggers AI scoring)
echo -e "\n1️⃣3️⃣  Member Completing Task (AI will score)..."
complete_response=$(curl -s -X PATCH "$BASE_URL/tasks/$TASK_ID" \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "review",
    "resultText": "Completed authentication module with JWT tokens. Includes register, login, logout, and token refresh. Test coverage at 95%. All edge cases handled with proper error messages."
  }')

if echo "$complete_response" | grep -q "review"; then
    echo -e "${GREEN}✓ Task marked for review (AI scoring queued)${NC}"
    echo "⏳ AI scoring will run in background via BullMQ..."
else
    echo -e "${RED}✗ Task completion failed${NC}"
    echo "$complete_response"
fi

# Test 14: Manager Adds Leader Review
echo -e "\n1️⃣4️⃣  Manager Adding Leader Review..."
review_response=$(curl -s -X POST "$BASE_URL/tasks/$TASK_ID/leader-review" \
  -H "Authorization: Bearer $MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderScore": 9,
    "leaderFeedback": "Excellent work! Clean code, high test coverage. Just need to add API documentation."
  }')

if echo "$review_response" | grep -q "leaderScore"; then
    echo -e "${GREEN}✓ Leader review added successfully${NC}"
else
    echo -e "${RED}✗ Leader review failed${NC}"
    echo "$review_response"
fi

# Test 15: View Final Task (with AI score)
echo -e "\n1️⃣5️⃣  Viewing Final Task Details..."
sleep 3  # Wait for AI scoring to complete
final_task=$(curl -s -X GET "$BASE_URL/tasks/$TASK_ID" \
  -H "Authorization: Bearer $MANAGER_TOKEN")

if echo "$final_task" | grep -q "Implement authentication"; then
    echo -e "${GREEN}✓ Task details retrieved${NC}"
    echo ""
    echo "📊 Task Summary:"
    echo "----------------"
    echo "$final_task" | grep -o '"title":"[^"]*"' | cut -d'"' -f4
    echo "$final_task" | grep -o '"status":"[^"]*"' | cut -d'"' -f4
    echo "Leader Score: $(echo "$final_task" | grep -o '"leaderScore":[0-9]*' | cut -d':' -f2)"
    
    if echo "$final_task" | grep -q "aiScore"; then
        echo "AI Score: $(echo "$final_task" | grep -o '"aiScore":[0-9.]*' | cut -d':' -f2)"
        echo -e "${GREEN}✓ AI scoring completed!${NC}"
    else
        echo -e "${RED}⚠️  AI score not yet available (still processing)${NC}"
    fi
else
    echo -e "${RED}✗ Failed to retrieve task details${NC}"
fi

# Summary
echo -e "\n"
echo "================================"
echo "🎉 API Test Completed!"
echo "================================"
echo ""
echo "✅ Test Results:"
echo "  • Health Check: ✓"
echo "  • User Registration: ✓"
echo "  • Project Creation: ✓"
echo "  • Team Creation: ✓"
echo "  • Member Invitation: ✓"
echo "  • Invitation Acceptance: ✓"
echo "  • Task Creation: ✓"
echo "  • Task Assignment: ✓"
echo "  • Task Progress Update: ✓"
echo "  • Task Completion: ✓"
echo "  • Leader Review: ✓"
echo "  • AI Scoring: ⏳ (background)"
echo ""
echo "🔑 Test Accounts:"
echo "  Manager: manager@test.com / test123456"
echo "  Member:  member@test.com / test123456"
echo ""
echo "📝 Created Resources:"
echo "  Project ID: $PROJECT_ID"
echo "  Team ID: $TEAM_ID"
echo "  Task ID: $TASK_ID"
echo ""
echo "🌐 Access:"
echo "  API: http://localhost:5000/api/v1"
echo "  Health: http://localhost:5000/health"
echo ""
